import { beforeEach, describe, expect, it, vi } from 'vitest';
import { saveLocation } from './locations';

const mocks = vi.hoisted(() => ({
  update: vi.fn(),
  removeStoredImage: vi.fn(),
  uploadCardImage: vi.fn(),
  imageColumns: vi.fn(),
}));

vi.mock('@/lib/images', () => ({
  removeStoredImage: mocks.removeStoredImage,
  uploadCardImage: mocks.uploadCardImage,
}));
vi.mock('./images', () => ({ imageColumns: mocks.imageColumns }));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: { card_image: 'old-card' }, error: null }),
        }),
      }),
      update: (values: unknown) => {
        mocks.update(values);
        return { eq: () => ({ select: async () => ({ data: [{ id: 'loc_1' }], error: null }) }) };
      },
    }),
  },
}));

const image = { imageSource: null, uploaded: { image: 'new' } };
const save = () =>
  saveLocation({ id: 'loc_1', input: { name: 'Cap Center' }, image, currentImage: 'old' });

describe('saveLocation', () => {
  beforeEach(() => vi.clearAllMocks());

  it('stores a card copy with a new picture and removes the old one', async () => {
    mocks.imageColumns.mockResolvedValue({ image: 'new', image_source: 'new' });
    mocks.uploadCardImage.mockResolvedValue('new-card');
    await save();
    expect(mocks.uploadCardImage).toHaveBeenCalledWith('new', 'location', 'Cap Center');
    expect(mocks.update.mock.calls[0][0]).toMatchObject({ image: 'new', card_image: 'new-card' });
    expect(mocks.removeStoredImage.mock.calls).toEqual([['old'], ['old-card']]);
  });

  it('still saves when the copy cannot be made', async () => {
    mocks.imageColumns.mockResolvedValue({ image: 'new', image_source: 'new' });
    mocks.uploadCardImage.mockResolvedValue(null);
    await save();
    expect(mocks.update.mock.calls[0][0]).toMatchObject({ image: 'new', card_image: null });
  });

  it('leaves the card copy alone when the picture does not change', async () => {
    mocks.imageColumns.mockResolvedValue(undefined);
    await save();
    expect(mocks.uploadCardImage).not.toHaveBeenCalled();
    expect(mocks.update.mock.calls[0][0]).not.toHaveProperty('card_image');
    expect(mocks.removeStoredImage).not.toHaveBeenCalled();
  });
});
