import { describe, expect, it } from 'vitest';
import { escapeHtml, getTextDifferences } from './getTextDifferences';

const PAYLOAD = '<img src=x onerror="alert(1)">';

describe('escapeHtml', () => {
  it('neutralises markup in user text', () => {
    expect(escapeHtml(`${PAYLOAD}&`)).toBe('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;&amp;');
  });
});

describe('getTextDifferences', () => {
  it('highlights changed words', () => {
    const { originalText, newText } = getTextDifferences('a b c', 'a x c');
    expect(originalText).toMatch(/^a <mark[^>]*>b<\/mark> c$/);
    expect(newText).toMatch(/^a <mark[^>]*>x<\/mark> c$/);
  });

  it('escapes markup in both texts', () => {
    const { originalText, newText } = getTextDifferences('old <b>bold</b>', `new ${PAYLOAD}`);
    expect(originalText).not.toContain('<b>');
    expect(newText).not.toContain('<img');
    expect(newText).toContain('&lt;img');
  });

  it('escapes when one side is empty', () => {
    expect(getTextDifferences('', PAYLOAD).newText).toBe(escapeHtml(PAYLOAD));
    expect(getTextDifferences(PAYLOAD, '').originalText).toBe(escapeHtml(PAYLOAD));
  });

  it('renders no element from a crafted suggestion', () => {
    const host = document.createElement('div');
    host.innerHTML = getTextDifferences('hello there', `hello ${PAYLOAD}`).newText;
    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelectorAll('mark').length).toBeGreaterThan(0);
  });
});
