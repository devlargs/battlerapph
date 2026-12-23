import { describe, expect, it } from 'vitest';
import { renderCss, renderNativeJson } from '../index';

describe('generated token files', () => {
  it('tokens.css is up to date (run: npm run tokens -w @battlerapph/tokens)', async () => {
    await expect(renderCss()).toMatchFileSnapshot('../../tokens.css');
  });

  it('tokens.json is up to date (run: npm run tokens -w @battlerapph/tokens)', async () => {
    await expect(renderNativeJson()).toMatchFileSnapshot('../../tokens.json');
  });
});
