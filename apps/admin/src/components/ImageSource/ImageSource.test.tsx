import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@/test-utils';
import ImageSource from './ImageSource';

const mockUploadFileAsync = vi.fn();
const mockShowErrorToast = vi.fn();

vi.mock('@/lib/images', () => ({
  uploadImage: (...args: unknown[]) => mockUploadFileAsync(...args),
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

const renderImageSource = (
  value = '',
  handleChange = vi.fn(),
  onUpload = vi.fn(),
  name = 'Damsa'
) => {
  render(
    <ImageSource
      isSubmitting={false}
      folder="emcee"
      getName={() => name}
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
      image: 'https://project.supabase.co/storage/v1/object/public/images/emcee/my-photo-1.webp',
    });

    fireEvent.click(screen.getByRole('radio', { name: 'Browse File' }));
    fireEvent.click(screen.getByTestId('dropzone'));

    await waitFor(() =>
      expect(handleChange).toHaveBeenCalledWith(
        'https://project.supabase.co/storage/v1/object/public/images/emcee/my-photo-1.webp'
      )
    );
    expect(mockUploadFileAsync).toHaveBeenCalledWith(expect.any(File), 'emcee', 'Damsa');
    // The form saves this as is instead of downloading the image again from its URL
    expect(onUpload).toHaveBeenCalledWith({
      image: 'https://project.supabase.co/storage/v1/object/public/images/emcee/my-photo-1.webp',
    });
  });

  it('uploads a single pasted image and uses the url from the response', async () => {
    const { handleChange } = renderImageSource();
    mockUploadFileAsync.mockResolvedValue({
      image: 'https://project.supabase.co/storage/v1/object/public/images/emcee/pasted-1.webp',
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
    expect(mockUploadFileAsync).toHaveBeenCalledWith(files[0], 'emcee', 'Damsa');
    expect(handleChange).toHaveBeenCalledWith(
      'https://project.supabase.co/storage/v1/object/public/images/emcee/pasted-1.webp'
    );
  });

  it('asks for the name before uploading', () => {
    renderImageSource('', vi.fn(), vi.fn(), ' ');

    fireEvent.click(screen.getByRole('radio', { name: 'Browse File' }));
    fireEvent.click(screen.getByTestId('dropzone'));

    expect(mockUploadFileAsync).not.toHaveBeenCalled();
    expect(mockShowErrorToast).toHaveBeenCalledWith(
      'Enter the name first. The picture file is named after it.'
    );
  });

  it('reports an error when the upload fails', async () => {
    const { handleChange } = renderImageSource();
    mockUploadFileAsync.mockRejectedValue(new Error('Upload failed: Payload too large'));

    fireEvent.click(screen.getByRole('radio', { name: 'Browse File' }));
    fireEvent.click(screen.getByTestId('dropzone'));

    await waitFor(() =>
      expect(mockShowErrorToast).toHaveBeenCalledWith('Upload failed: Payload too large')
    );
    expect(handleChange).not.toHaveBeenCalled();
  });
});
