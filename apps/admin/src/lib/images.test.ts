import { describe, expect, it, vi } from 'vitest';
import { centredSquare, imageObjectPath, storedImagePath } from './images';

vi.mock('@/lib/supabase', () => ({ IMAGES_BUCKET: 'images', supabase: {} }));

describe('imageObjectPath', () => {
  it('names the file from the record and carries the picture size', () => {
    expect(imageObjectPath('event', 'Unibersikulo 9', { width: 452, height: 679 }, 'webp')).toMatch(
      /^event\/unibersikulo-9-\d+--w=452--h=679\.webp$/
    );
  });
});

describe('storedImagePath', () => {
  it('ignores a size carried as a query', () => {
    const base = 'https://x.supabase.co/storage/v1/object/public/images/event/a-1.webp';
    expect(storedImagePath(`${base}?--w=716--h=428`)).toBe('event/a-1.webp');
  });
});

describe('centredSquare', () => {
  it('takes the middle of a tall or wide picture', () => {
    expect(centredSquare({ width: 1638, height: 2048 })).toEqual({
      x: 0,
      y: 205,
      width: 1638,
      height: 1638,
    });
    expect(centredSquare({ width: 300, height: 100 })).toMatchObject({ x: 100, y: 0, width: 100 });
  });
});
