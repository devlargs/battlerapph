import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { generateEmceePlugin } from './generate-emcee-plugin.mjs';

// A stand-in for `claude` that logs how it was started and answers by alias. It
// starts through a shebang, which Windows does not have.
describe.skipIf(process.platform === 'win32')('the generate-emcee endpoint', () => {
  const dir = mkdtempSync(join(tmpdir(), 'generate-emcee-test-'));
  const log = join(dir, 'call.json');
  const details = { firstName: { value: 'Marlon', confidence: 97, source: 'https://a.ph' } };
  const servers = [];

  const listen = async (options) => {
    let handler;
    generateEmceePlugin(options).configureServer({
      middlewares: { use: (_path, handle) => (handler = handle) },
      config: { logger: { error: () => {} } },
    });
    const server = createServer((req, res) => handler(req, res));
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', resolve);
    });
    servers.push(server);
    const url = `http://127.0.0.1:${server.address().port}`;
    return (body, headers) => fetch(url, { method: 'POST', body: JSON.stringify(body), headers });
  };
  const linesOf = async (response) =>
    (await response.text())
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));

  const claudePath = join(dir, 'claude');
  let post;

  beforeAll(async () => {
    writeFileSync(
      claudePath,
      `#!${process.execPath}
const fs = require('node:fs');
const prompt = fs.readFileSync(0, 'utf8');
fs.writeFileSync(${JSON.stringify(log)}, JSON.stringify({ args: process.argv.slice(2), env: process.env, cwd: process.cwd(), prompt }));
const print = (event) => console.log(JSON.stringify(event));
const use = (name, input) => print({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } });
if (prompt.includes('Signed Out')) {
  print({ type: 'result', is_error: true, result: 'Not logged in' });
  process.exitCode = 1;
} else if (prompt.includes('Garbled')) {
  console.log('oops');
} else {
  print({ type: 'system', subtype: 'init' });
  use('WebSearch', { query: 'Loonie fliptop' });
  use('WebFetch', { url: 'https://www.fliptop.com.ph/emcees/loonie', prompt: 'Who?' });
  use('StructuredOutput', {});
  setTimeout(() => print({ type: 'result', is_error: false, structured_output: ${JSON.stringify(details)} }), prompt.includes('Slow') ? 400 : 0);
}
`
    );
    chmodSync(claudePath, 0o755);
    post = await listen({ claudePath });
  });

  afterEach(() => vi.unstubAllEnvs());

  afterAll(async () => {
    await Promise.all(servers.map((server) => new Promise((resolve) => server.close(resolve))));
    rmSync(dir, { recursive: true, force: true });
  });

  it('asks Haiku at medium effort with web tools only, on the subscription', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'sk-test');
    const response = await post({ alias: 'Loonie', battles: ['Loonie vs Abra'] });

    expect(response.status).toBe(200);
    expect(await linesOf(response)).toEqual([
      { step: 'searching', target: 'Loonie fliptop' },
      { step: 'reading', target: 'https://www.fliptop.com.ph/emcees/loonie' },
      { step: 'done', details },
    ]);
    const { args, env, cwd, prompt } = JSON.parse(readFileSync(log, 'utf8'));
    const after = (flag) => args[args.indexOf(flag) + 1];
    expect(after('--model')).toBe('haiku');
    expect(after('--output-format')).toBe('stream-json');
    expect(after('--effort')).toBe('medium');
    expect(after('--tools')).toBe('WebSearch,WebFetch');
    expect(args).toEqual(expect.arrayContaining(['--restricted', '--strict-mcp-config']));
    expect(env.ANTHROPIC_API_KEY).toBeUndefined();
    expect(cwd).toContain('battlerapph-emcee-');
    expect(prompt).toContain('Loonie vs Abra');
  });

  it('refuses other sites and requests without an alias', async () => {
    expect((await post({ alias: 'Loonie' }, { Origin: 'https://evil.example' })).status).toBe(403);
    expect((await post({ alias: ' ' })).status).toBe(400);
    expect((await post({ alias: 'Loonie', battles: 'x' })).status).toBe(400);
  });

  it('runs one search at a time', async () => {
    const first = post({ alias: 'Slow' });
    await new Promise((resolve) => {
      setTimeout(resolve, 100);
    });
    expect((await post({ alias: 'Loonie' })).status).toBe(409);
    expect((await linesOf(await first)).at(-1)).toEqual({ step: 'done', details });
    expect((await post({ alias: 'Loonie' })).status).toBe(200);
  });

  it('stops Claude when the request is cancelled', async () => {
    const response = await post({ alias: 'Slow' });
    await response.body.cancel();
    const next = await vi.waitFor(async () => {
      const answer = await post({ alias: 'Loonie' });
      expect(answer.status).toBe(200);
      return answer;
    }, 300);
    expect((await linesOf(next)).at(-1)).toEqual({ step: 'done', details });
  });

  it('says why Claude failed', async () => {
    const failure = async (response) => (await linesOf(await response)).at(-1);
    expect(await failure(post({ alias: 'Signed Out' }))).toEqual({
      step: 'error',
      message: 'Claude: Not logged in',
    });
    expect((await failure(post({ alias: 'Garbled' }))).message).toMatch(/no usable answer/);

    const missing = await listen({ claudePath: join(dir, 'missing') });
    expect((await failure(missing({ alias: 'Loonie' }))).message).toMatch(/not found/);

    const impatient = await listen({ claudePath, timeoutMs: 150 });
    expect((await failure(impatient({ alias: 'Slow' }))).message).toMatch(/too long/);
  });
});
