import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FileWithPath } from '@mantine/dropzone';
import { fireEvent, render, screen, waitFor } from '@/test-utils';
import { ImagePreview } from './ImagePreview';

vi.mock('react-icons/fi', () => ({
  FiX: () => <div data-testid="remove-icon">X</div>,
}));

describe('ImagePreview', () => {
  const mockFile = new File(['test'], 'test.png', { type: 'image/png' });
  const mockFileWithPath = Object.assign(mockFile, { path: 'test.png' }) as FileWithPath;
  const mockExistingImage = 'https://example.com/existing-image.jpg';

  beforeEach(() => {
    vi.clearAllMocks();
    global.URL.createObjectURL = vi.fn(() => 'mock-url');
    global.URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(<ImagePreview files={[]} onRemove={vi.fn()} />);
    expect(screen.queryByTestId('remove-icon')).not.toBeInTheDocument();
  });

  it('renders nothing when no files or existing image are provided', () => {
    render(<ImagePreview files={[]} onRemove={vi.fn()} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders existing image when provided and no files are uploaded', () => {
    render(
      <ImagePreview
        files={[]}
        existingImage={mockExistingImage}
        onRemove={vi.fn()}
        onRemoveExisting={vi.fn()}
      />
    );

    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('src', mockExistingImage);
  });

  it('shows new file preview when file is uploaded', async () => {
    render(
      <ImagePreview
        files={[mockFileWithPath]}
        existingImage={mockExistingImage}
        onRemove={vi.fn()}
        onRemoveExisting={vi.fn()}
      />
    );

    await waitFor(() => {
      const image = screen.getByRole('img');
      expect(image).toHaveAttribute('src', 'mock-url');
    });
  });

  it('calls onRemove when remove button is clicked on new file', async () => {
    const onRemove = vi.fn();
    render(
      <ImagePreview
        files={[mockFileWithPath]}
        existingImage={mockExistingImage}
        onRemove={onRemove}
        onRemoveExisting={vi.fn()}
      />
    );

    await waitFor(() => {
      const removeButton = screen.getByRole('button');
      fireEvent.click(removeButton);
      expect(onRemove).toHaveBeenCalledWith(0);
    });
  });

  it('calls onRemoveExisting when remove button is clicked on existing image', () => {
    const onRemoveExisting = vi.fn();
    render(
      <ImagePreview
        files={[]}
        existingImage={mockExistingImage}
        onRemove={vi.fn()}
        onRemoveExisting={onRemoveExisting}
      />
    );

    const removeButton = screen.getByRole('button');
    fireEvent.click(removeButton);
    expect(onRemoveExisting).toHaveBeenCalled();
  });

  it('does not show existing image after new file is uploaded and removed', async () => {
    const { rerender } = render(
      <ImagePreview
        files={[mockFileWithPath]}
        existingImage={mockExistingImage}
        onRemove={vi.fn()}
        onRemoveExisting={vi.fn()}
      />
    );

    // First render with new file
    await waitFor(() => {
      const image = screen.getByRole('img');
      expect(image).toHaveAttribute('src', 'mock-url');
    });

    // Simulate image load to trigger hasUploaded state
    const image = screen.getByRole('img');
    fireEvent.load(image);

    // Re-render with no files (simulating file removal)
    rerender(
      <ImagePreview
        files={[]}
        existingImage={mockExistingImage}
        onRemove={vi.fn()}
        onRemoveExisting={vi.fn()}
      />
    );

    // Should not show any image
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('shows error message when image fails to load', async () => {
    render(
      <ImagePreview
        files={[mockFileWithPath]}
        existingImage={mockExistingImage}
        onRemove={vi.fn()}
        onRemoveExisting={vi.fn()}
      />
    );

    // Simulate image error
    const image = screen.getByRole('img');
    fireEvent.error(image);

    await waitFor(() => {
      expect(screen.getByText('Failed to load uploaded image')).toBeInTheDocument();
      expect(
        screen.getByText('Please check the browser console for more details.')
      ).toBeInTheDocument();
    });
  });

  it('displays existing image when provided', () => {
    render(<ImagePreview files={[]} existingImage={mockExistingImage} onRemove={vi.fn()} />);

    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('src', mockExistingImage);
  });

  it('creates and revokes object URLs for uploaded files', async () => {
    render(
      <ImagePreview
        files={[mockFileWithPath]}
        existingImage={mockExistingImage}
        onRemove={vi.fn()}
        onRemoveExisting={vi.fn()}
      />
    );

    expect(global.URL.createObjectURL).toHaveBeenCalledWith(mockFileWithPath);

    await waitFor(() => {
      const image = screen.getByRole('img');
      fireEvent.load(image);
      expect(global.URL.revokeObjectURL).toHaveBeenCalledWith('mock-url');
    });
  });
});
