import { describe, expect, it } from 'vitest';
import { isAccountBlockedResponse } from '../index';

const response = (status: number, json: () => Promise<unknown>) => ({
  status,
  clone: () => ({ json }),
});

describe('isAccountBlockedResponse', () => {
  it('recognises the refusal of a blocked account', async () => {
    const body = { code: '42501', message: 'account_blocked: this account has been blocked' };
    expect(await isAccountBlockedResponse(response(403, async () => body))).toBe(true);
  });

  it.each([
    ['another refusal', 403, { message: 'permission denied for table battles' }],
    ['no message', 403, null],
    ['another status', 400, { message: 'account_blocked: nope' }],
  ])('ignores %s', async (_name, status, body) => {
    expect(await isAccountBlockedResponse(response(status, async () => body))).toBe(false);
  });

  it('ignores a body that is not JSON', async () => {
    const broken = response(403, () => Promise.reject(new Error('not JSON')));
    expect(await isAccountBlockedResponse(broken)).toBe(false);
  });
});
