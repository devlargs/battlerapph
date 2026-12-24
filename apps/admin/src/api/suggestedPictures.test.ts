import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applySuggestedPicture, removeSuggestedPicture } from './suggestedPictures';

const mocks = vi.hoisted(() => ({
  download: vi.fn(),
  remove: vi.fn(),
  uploadImage: vi.fn(),
  saveEmcee: vi.fn(),
}));

vi.mock('@/lib/images', () => ({ uploadImage: mocks.uploadImage }));
vi.mock('./emcees', () => ({ saveEmcee: mocks.saveEmcee, emceeKeys: { all: ['emcees'] } }));
vi.mock('@/lib/supabase', () => ({
  SUGGESTIONS_BUCKET: 'suggestions',
  supabase: { storage: { from: () => ({ download: mocks.download, remove: mocks.remove }) } },
}));

const emcee = { id: 'emc_1', alias: 'Loonie', image: 'old' };

describe('suggested pictures', () => {
  beforeEach(() => vi.resetAllMocks());

  it('copies a stored picture to the public images as the emcee picture', async () => {
    const blob = new Blob(['x'], { type: 'image/webp' });
    mocks.download.mockResolvedValue({ data: blob, error: null });
    mocks.uploadImage.mockResolvedValue({ image: 'https://cdn/new.webp' });
    await applySuggestedPicture({ emcee, content: 'emcee/new.webp' });
    expect(mocks.uploadImage).toHaveBeenCalledWith(blob, 'emcee', 'Loonie');
    expect(mocks.saveEmcee).toHaveBeenCalledWith({
      id: 'emc_1',
      input: {},
      image: { imageSource: 'https://cdn/new.webp', uploaded: { image: 'https://cdn/new.webp' } },
      currentName: 'Loonie',
      currentImage: 'old',
    });
  });

  it('leaves a link to be downloaded by the save', async () => {
    await applySuggestedPicture({ emcee, content: 'https://x.co/a.jpg' });
    expect(mocks.download).not.toHaveBeenCalled();
    expect(mocks.saveEmcee.mock.calls[0][0].image).toEqual({
      imageSource: 'https://x.co/a.jpg',
      uploaded: null,
    });
  });

  it('removes stored pictures only', async () => {
    mocks.remove.mockResolvedValue({ error: null });
    await removeSuggestedPicture('https://x.co/a.jpg');
    expect(mocks.remove).not.toHaveBeenCalled();
    await removeSuggestedPicture('emcee/new.webp');
    expect(mocks.remove).toHaveBeenCalledWith(['emcee/new.webp']);
  });
});
