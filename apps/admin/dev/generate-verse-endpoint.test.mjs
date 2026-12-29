import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { generateVersePlugin, parseRange } from './generate-verse-plugin.mjs';

describe('parseRange', () => {
  it.each([
    [{}, { start: 0, end: null, isPart: false }],
    [
      { start: 1076, end: null },
      { start: 1076, end: null, isPart: true },
    ],
    [
      { start: 0, end: 60 },
      { start: 0, end: 60, isPart: true },
    ],
  ])('reads %o', (body, range) => {
    expect(parseRange(body)).toEqual(range);
  });

  it.each([
    { start: -1 },
    { start: 60, end: 60 },
    { start: '10' },
    { start: 5, end: '-x' },
    { end: 0 },
  ])('refuses %o', (body) => {
    expect(parseRange(body)).toBeNull();
  });
});

// Stand-ins for the tools: each logs its arguments and writes what the next one
// reads. They start through a shebang, which Windows does not have.
describe.skipIf(process.platform === 'win32')('the endpoint', () => {
  const dir = mkdtempSync(join(tmpdir(), 'generate-verse-test-'));
  const log = join(dir, 'calls.log');
  const calls = () =>
    readFileSync(log, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line))
      .filter(({ args }) => !/^--?version$/.test(args[0]));
  const argsOf = (tool) => calls().find((call) => call.tool === tool)?.args;

  const fakeTool = (tool, work) => {
    const path = join(dir, tool);
    writeFileSync(
      path,
      `#!${process.execPath}
const fs = require('node:fs');
const args = process.argv.slice(2);
fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify({ tool: '${tool}', args }) + '\\n');
const after = (flag) => args[args.indexOf(flag) + 1];
if (!/^--?version$/.test(args[0])) { ${work} }
`
    );
    chmodSync(path, 0o755);
    return path;
  };

  const systemPath = process.env.PATH;
  let server;
  let url;
  const post = (body) => fetch(url, { method: 'POST', body: JSON.stringify(body) });
  const steps = async (response) =>
    (await response.text())
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  const youtubeId = 'qTxu9t8edV8';

  beforeAll(async () => {
    writeFileSync(join(dir, 'model.bin'), '');
    fakeTool('caffeinate', '');
    process.env.PATH = `${dir}:${systemPath}`;
    const plugin = generateVersePlugin({
      ytDlpPath: fakeTool(
        'yt-dlp',
        `fs.writeFileSync(after('--output').replace('%(ext)s', 'webm'), '');`
      ),
      // A 100-second video: 32,000 bytes for each second that is left of it.
      ffmpegPath: fakeTool(
        'ffmpeg',
        `const start = args.includes('-ss') ? Number(after('-ss')) : 0;
         const length = args.includes('-t') ? Number(after('-t')) : Infinity;
         const seconds = Math.max(0, Math.min(100 - start, length));
         fs.writeFileSync(args.at(-1), Buffer.alloc(seconds * 32000));`
      ),
      whisperCliPath: fakeTool(
        'whisper',
        `setTimeout(() => fs.writeFileSync(after('-of') + '.json', JSON.stringify({ transcription: [
           { text: ' ako', offsets: { from: 1500, to: 2000 }, tokens: [{ text: ' ako', offsets: { from: 1500, to: 2000 } }] },
         ] })), 150);`
      ),
      whisperModelPath: join(dir, 'model.bin'),
    });
    let handler;
    plugin.configureServer({
      middlewares: { use: (_path, handle) => (handler = handle) },
      config: { logger: { error: () => {} } },
    });
    server = createServer((req, res) => handler(req, res));
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', resolve);
    });
    url = `http://127.0.0.1:${server.address().port}`;
  });

  beforeEach(() => writeFileSync(log, ''));

  afterAll(async () => {
    process.env.PATH = systemPath;
    await new Promise((resolve) => {
      server.close(resolve);
    });
    rmSync(dir, { recursive: true, force: true });
  });

  // First, because the jobs of the tests after it share the same `caffeinate`.
  it.runIf(process.platform === 'darwin')('keeps a Mac awake between two jobs', async () => {
    await steps(await post({ youtubeId }));
    await steps(await post({ youtubeId }));

    expect(calls().filter(({ tool }) => tool === 'whisper')).toHaveLength(2);
    expect(calls().filter(({ tool }) => tool === 'caffeinate')).toHaveLength(1);
  });

  it('transcribes a whole video without carrying Whisper’s own text over', async () => {
    const answer = await steps(await post({ youtubeId }));

    expect(answer.map(({ step }) => step)).toEqual(['downloading', 'transcribing', 'done']);
    expect(answer.at(-1)).toMatchObject({ from: 0, to: 100 });
    expect(argsOf('whisper').join(' ')).toContain('-mc 0');
    expect(argsOf('yt-dlp')).toContain('--abort-on-unavailable-fragments');
    expect(argsOf('ffmpeg')).not.toContain('-ss');
  });

  it('cuts a range and answers with times in the video', async () => {
    const answer = await steps(await post({ youtubeId, start: 40, end: 70 }));

    expect(argsOf('ffmpeg').join(' ')).toMatch(/-ss 40 -i .* -t 30 /);
    expect(answer.at(-1)).toMatchObject({ step: 'done', from: 40, to: 70 });
    expect(answer.at(-1).segments[0]).toMatchObject({
      offsets: { from: 41500, to: 42000 },
      tokens: [{ offsets: { from: 41500, to: 42000 } }],
    });
  });

  it('takes an end past the video as its end, and refuses a start past it', async () => {
    expect((await steps(await post({ youtubeId, start: 90, end: 500 }))).at(-1)).toMatchObject({
      from: 90,
      to: 100,
    });
    expect((await steps(await post({ youtubeId, start: 200, end: null }))).at(-1)).toMatchObject({
      step: 'error',
      stage: 'range',
    });
    expect((await post({ youtubeId, start: 20, end: 10 })).status).toBe(400);
  });

  it('lets a range wait for its turn and still turns the queue away', async () => {
    const first = steps(await post({ youtubeId }));
    const range = steps(await post({ youtubeId, start: 10 }));
    expect((await post({ youtubeId })).status).toBe(409);

    expect((await first).at(-1).step).toBe('done');
    expect((await range).map(({ step }) => step)).toEqual([
      'waiting',
      'downloading',
      'transcribing',
      'done',
    ]);
    expect((await steps(await post({ youtubeId }))).at(-1).step).toBe('done');
  });

  it('forgets a waiting range whose request is closed', async () => {
    const first = steps(await post({ youtubeId }));
    // jsdom's AbortSignal does not work with Node's fetch.
    const closed = request(url, { method: 'POST' });
    closed.on('error', () => {});
    closed.end(JSON.stringify({ youtubeId, start: 10 }));
    await new Promise((resolve) => {
      closed.on('response', resolve);
    });
    closed.destroy();

    await first;
    expect((await steps(await post({ youtubeId }))).at(-1).step).toBe('done');
    expect(calls().filter(({ tool }) => tool === 'whisper')).toHaveLength(2);
  });
});
