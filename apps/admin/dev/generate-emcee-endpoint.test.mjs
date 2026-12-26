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

  const claudePath = join(dir, 'claude');
  let post;

  beforeAll(async () => {
    writeFileSync(
      claudePath,
      `#!${process.execPath}
const fs = require('node:fs');
const prompt = fs.readFileSync(0, 'utf8');
fs.writeFileSync(${JSON.stringify(log)}, JSON.stringify({ args: process.argv.slice(2), env: process.env, cwd: process.cwd(), prompt }));
if (prompt.includes('Signed Out')) {
  console.log(JSON.stringify({ is_error: true, result: 'Not logged in' }));
  process.exitCode = 1;
} else if (prompt.includes('Garbled')) {
  console.log('oops');
} else {
  setTimeout(() => console.log(JSON.stringify({ is_error: false, structured_output: ${JSON.stringify(details)} })), prompt.includes('Slow') ? 400 : 0);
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
    expect(await response.json()).toEqual({ details });
    const { args, env, cwd, prompt } = JSON.parse(readFileSync(log, 'utf8'));
    const after = (flag) => args[args.indexOf(flag) + 1];
    expect(after('--model')).toBe('haiku');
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
    expect((await first).status).toBe(200);
    expect((await post({ alias: 'Loonie' })).status).toBe(200);
  });

  it('says why Claude failed', async () => {
    const signedOut = await post({ alias: 'Signed Out' });
    expect(signedOut.status).toBe(502);
    expect((await signedOut.json()).message).toContain('Not logged in');
    expect((await post({ alias: 'Garbled' })).status).toBe(502);

    const missing = await listen({ claudePath: join(dir, 'missing') });
    expect((await (await missing({ alias: 'Loonie' })).json()).message).toMatch(/not found/);

    const impatient = await listen({ claudePath, timeoutMs: 150 });
    expect((await impatient({ alias: 'Slow' })).status).toBe(504);
  });
});
