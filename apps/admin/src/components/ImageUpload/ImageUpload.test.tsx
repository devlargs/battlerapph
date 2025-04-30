import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { ImageUpload } from './ImageUpload';

const mockCreateObjectURL = vi.fn((file: File) => `mock-url-${file.name}`);
const mockRevokeObjectURL = vi.fn();

Object.defineProperty(URL, 'createObjectURL', {
  value: mockCreateObjectURL,
  writable: true,
});

Object.defineProperty(URL, 'revokeObjectURL', {
  value: mockRevokeObjectURL,
  writable: true,
});

vi.mock('@mantine/dropzone', () => ({
  Dropzone: ({
    children,
    onDrop,
  }: {
    children: React.ReactNode;
    onDrop: (files: File[]) => void;
  }) => {
    const handleDrop = () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      onDrop([file]);
    };

    return (
      <button
        data-testid="dropzone"
        onClick={handleDrop}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleDrop();
          }
        }}
      >
        {children}
      </button>
    );
  },
  IMAGE_MIME_TYPE: ['image/jpeg', 'image/png'],
}));

vi.mock('@/components/ImagePreview/ImagePreview', () => ({
  ImagePreview: ({ files, existingImage, onRemove, onRemoveExisting }: any) => (
    <div data-testid="image-preview">
      {files.map((file: File, index: number) => (
        <div key={index}>
          <img src={mockCreateObjectURL(file)} alt={`Preview ${index}`} />
          <button onClick={() => onRemove(index)}>Remove</button>
        </div>
      ))}
      {existingImage && (
        <div>
          <img src={existingImage} alt="Existing" />
          <button onClick={onRemoveExisting}>Remove Existing</button>
        </div>
      )}
    </div>
  ),
}));

describe('ImageUpload', () => {
  const defaultProps = {
    onFilesChange: vi.fn(),
    label: 'Upload Image',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateObjectURL.mockClear();
    mockRevokeObjectURL.mockClear();
  });

  it('renders without crashing', () => {
    render(<ImageUpload {...defaultProps} />);
    expect(screen.getByTestId('dropzone')).toBeInTheDocument();
    expect(screen.getByText('Upload Image')).toBeInTheDocument();
  });

  it('handles file drop correctly', () => {
    render(<ImageUpload {...defaultProps} />);

    const dropzone = screen.getByTestId('dropzone');
    fireEvent.click(dropzone);

    expect(defaultProps.onFilesChange).toHaveBeenCalledWith([
      expect.objectContaining({
        name: 'test.jpg',
        type: 'image/jpeg',
      }),
    ]);
  });

  it('displays custom label', () => {
    const customLabel = 'Custom Drop Zone Label';
    render(<ImageUpload {...defaultProps} label={customLabel} />);
    expect(screen.getByText(customLabel)).toBeInTheDocument();
  });

  it('handles existing image', () => {
    const existingImage = 'https://example.com/image.jpg';
    const onExistingImageChange = vi.fn();
    render(
      <ImageUpload
        {...defaultProps}
        existingImage={existingImage}
        onExistingImageChange={onExistingImageChange}
      />
    );

    const preview = screen.getByTestId('image-preview');
    expect(preview).toBeInTheDocument();

    const removeButton = screen.getByText('Remove Existing');
    fireEvent.click(removeButton);

    expect(onExistingImageChange).toHaveBeenCalledWith(undefined);
  });

  it('handles file removal', () => {
    const onFilesChange = vi.fn();
    render(<ImageUpload {...defaultProps} onFilesChange={onFilesChange} />);

    const dropzone = screen.getByTestId('dropzone');
    fireEvent.click(dropzone);

    const removeButton = screen.getByText('Remove');
    fireEvent.click(removeButton);

    expect(onFilesChange).toHaveBeenLastCalledWith([]);
  });

  it('maintains state between file operations', () => {
    const onFilesChange = vi.fn();
    render(<ImageUpload {...defaultProps} onFilesChange={onFilesChange} />);

    const dropzone = screen.getByTestId('dropzone');
    fireEvent.click(dropzone);

    fireEvent.click(dropzone);

    const calls = onFilesChange.mock.calls;
    expect(calls).toHaveLength(2);

    expect(calls[0][0]).toHaveLength(1);
    expect(calls[0][0][0]).toBeInstanceOf(File);
    expect(calls[0][0][0].name).toBe('test.jpg');
    expect(calls[0][0][0].type).toBe('image/jpeg');

    expect(calls[1][0]).toHaveLength(1);
    expect(calls[1][0][0]).toBeInstanceOf(File);
    expect(calls[1][0][0].name).toBe('test.jpg');
    expect(calls[1][0][0].type).toBe('image/jpeg');
  });
});
