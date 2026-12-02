import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@/test-utils';
import ImageSource from './ImageSource';

const mockUploadFileAsync = vi.fn();
const mockShowErrorToast = vi.fn();

vi.mock('@/hooks/useFileUpload', () => ({
  useFileUpload: () => ({
    mutateAsync: mockUploadFileAsync,
    isPending: false,
  }),
}));

vi.mock('@/utils/showErrorToast', () => ({
  showErrorToast: (message: string) => mockShowErrorToast(message),
}));

vi.mock('@mantine/dropzone', () => ({
  Dropzone: ({ children, onDrop }: { children: React.ReactNode; onDrop: (f: File[]) => void }) => (
    <div>
      <button
        data-testid="dropzone"
        onClick={() => onDrop([new File(['test'], 'my-photo.jpg', { type: 'image/jpeg' })])}
      >
        drop
      </button>
      {children}
    </div>
  ),
  IMAGE_MIME_TYPE: ['image/jpeg', 'image/png'],
}));

const renderImageSource = (value = '', handleChange = vi.fn(), onUpload = vi.fn()) => {
  render(
    <ImageSource
      isSubmitting={false}
      folder="emcee"
      onUpload={onUpload}
      field={{
        name: 'imageSource',
        state: { value },
        handleBlur: vi.fn(),
        handleChange,
      }}
    />
  );

  return { handleChange, onUpload };
};

describe('ImageSource', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('defaults to the link mode and renders the url input', () => {
    renderImageSource('https://example.com/image.jpg');

    expect(screen.getByRole('radio', { name: 'Via Link' })).toBeChecked();
    expect(screen.getByDisplayValue('https://example.com/image.jpg')).toBeInTheDocument();
  });

  it('updates the field and drops any upload when the url is typed', () => {
    const { handleChange, onUpload } = renderImageSource();

    fireEvent.change(screen.getByLabelText('Image Source'), {
      target: { value: 'https://example.com/typed.jpg' },
    });

    expect(handleChange).toHaveBeenCalledWith('https://example.com/typed.jpg');
    expect(onUpload).toHaveBeenCalledWith(null);
  });

  it('uploads a browsed file and uses the url from the response', async () => {
    const { handleChange, onUpload } = renderImageSource();
    mockUploadFileAsync.mockResolvedValue({
      image: 'production/emcee/my-photo.jpg',
      imageBlurHash: 'blur',
      imageUrl: 'https://cdn.test.net/production/emcee/my-photo.jpg',
    });

    fireEvent.click(screen.getByRole('radio', { name: 'Browse File' }));
    fireEvent.click(screen.getByTestId('dropzone'));

    await waitFor(() =>
      expect(handleChange).toHaveBeenCalledWith(
        'https://cdn.test.net/production/emcee/my-photo.jpg'
      )
    );
    expect(mockUploadFileAsync).toHaveBeenCalledWith({
      file: expect.any(File),
      options: { folder: 'emcee', filename: 'my-photo' },
    });
    // The form submits this so the API stores the image as is instead of re-uploading it
    expect(onUpload).toHaveBeenCalledWith({
      image: 'production/emcee/my-photo.jpg',
      imageBlurHash: 'blur',
      imageUrl: 'https://cdn.test.net/production/emcee/my-photo.jpg',
    });
  });

  it('uploads a single pasted image and uses the url from the response', async () => {
    const { handleChange } = renderImageSource();
    mockUploadFileAsync.mockResolvedValue({
      image: 'production/emcee/pasted.png',
      imageBlurHash: 'blur',
      imageUrl: 'https://cdn.test.net/production/emcee/pasted.png',
    });

    fireEvent.click(screen.getByRole('radio', { name: 'Clipboard' }));
    expect(screen.getByText('No images pasted yet')).toBeInTheDocument();

    const files = [
      new File(['a'], 'pasted.png', { type: 'image/png' }),
      new File(['b'], 'second.png', { type: 'image/png' }),
    ];
    const pasteEvent = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(pasteEvent, 'clipboardData', { value: { files } });
    act(() => {
      document.dispatchEvent(pasteEvent);
    });

    await waitFor(() => expect(mockUploadFileAsync).toHaveBeenCalledTimes(1));
    expect(mockUploadFileAsync).toHaveBeenCalledWith({
      file: files[0],
      options: { folder: 'emcee', filename: 'pasted' },
    });
    expect(handleChange).toHaveBeenCalledWith('https://cdn.test.net/production/emcee/pasted.png');
  });

  it('reports an error when the upload returns no url', async () => {
    const { handleChange } = renderImageSource();
    mockUploadFileAsync.mockResolvedValue({ image: '', imageBlurHash: '', imageUrl: '' });

    fireEvent.click(screen.getByRole('radio', { name: 'Browse File' }));
    fireEvent.click(screen.getByTestId('dropzone'));

    await waitFor(() =>
      expect(mockShowErrorToast).toHaveBeenCalledWith('Upload failed, no image URL was returned')
    );
    expect(handleChange).not.toHaveBeenCalled();
  });
});
