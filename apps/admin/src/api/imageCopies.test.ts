import { beforeEach, describe, expect, it, vi } from 'vitest';
import { saveEmcee } from './emcees';
import { saveLocation } from './locations';

const mocks = vi.hoisted(() => ({
  update: vi.fn(),
  removeStoredImage: vi.fn(),
  uploadImageCopies: vi.fn(),
  resolveImageColumns: vi.fn(),
}));

vi.mock('@/lib/images', () => ({
  removeStoredImage: mocks.removeStoredImage,
  uploadImageCopies: mocks.uploadImageCopies,
  resolveImageColumns: mocks.resolveImageColumns,
  imageCopyColumns: (entity: string) =>
    entity === 'emcee' ? ['card_image', 'face_image'] : ['card_image'],
}));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: { card_image: 'old-card', face_image: 'old-face' },
            error: null,
          }),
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
    mocks.resolveImageColumns.mockResolvedValue({ image: 'new', image_source: 'new' });
    mocks.uploadImageCopies.mockResolvedValue({ card_image: 'new-card' });
    await save();
    expect(mocks.uploadImageCopies).toHaveBeenCalledWith('new', 'location', 'Cap Center');
    expect(mocks.update.mock.calls[0][0]).toMatchObject({ image: 'new', card_image: 'new-card' });
    expect(mocks.removeStoredImage.mock.calls).toEqual([['old'], ['old-card']]);
  });

  it('still saves when the copy cannot be made', async () => {
    mocks.resolveImageColumns.mockResolvedValue({ image: 'new', image_source: 'new' });
    mocks.uploadImageCopies.mockResolvedValue({ card_image: null });
    await save();
    expect(mocks.update.mock.calls[0][0]).toMatchObject({ image: 'new', card_image: null });
  });

  it('leaves the card copy alone when the picture does not change', async () => {
    mocks.resolveImageColumns.mockResolvedValue(undefined);
    await save();
    expect(mocks.uploadImageCopies).not.toHaveBeenCalled();
    expect(mocks.update.mock.calls[0][0]).not.toHaveProperty('card_image');
    expect(mocks.removeStoredImage).not.toHaveBeenCalled();
  });
});

describe('saveEmcee', () => {
  beforeEach(() => vi.clearAllMocks());

  it('stores a card and a face copy and removes the old ones', async () => {
    mocks.resolveImageColumns.mockResolvedValue({ image: 'new', image_source: 'new' });
    mocks.uploadImageCopies.mockResolvedValue({ card_image: 'new-card', face_image: 'new-face' });
    await saveEmcee({ id: 'emc_1', input: { alias: 'Loonie' }, image, currentImage: 'old' });
    expect(mocks.uploadImageCopies).toHaveBeenCalledWith('new', 'emcee', 'Loonie');
    expect(mocks.update.mock.calls[0][0]).toMatchObject({
      card_image: 'new-card',
      face_image: 'new-face',
    });
    expect(mocks.removeStoredImage.mock.calls).toEqual([['old'], ['old-card'], ['old-face']]);
  });
});
