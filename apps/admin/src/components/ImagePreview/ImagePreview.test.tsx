import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { ImagePreview } from './ImagePreview';

vi.mock('react-icons/fi', () => ({
  FiX: () => <div data-testid="remove-icon">X</div>,
}));

const mockCreateObjectURL = vi.fn(() => 'mock-url');
const mockRevokeObjectURL = vi.fn();

Object.defineProperty(URL, 'createObjectURL', {
  value: mockCreateObjectURL,
  writable: true,
});

Object.defineProperty(URL, 'revokeObjectURL', {
  value: mockRevokeObjectURL,
  writable: true,
});

describe('ImagePreview', () => {
  const defaultProps = {
    files: [],
    onRemove: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateObjectURL.mockClear();
    mockRevokeObjectURL.mockClear();
  });

  it('renders without crashing', () => {
    render(<ImagePreview {...defaultProps} />);
    expect(screen.queryByTestId('remove-icon')).not.toBeInTheDocument();
  });

  it('displays error message when image fails to load', () => {
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    render(<ImagePreview {...defaultProps} files={[file]} />);

    const image = screen.getByRole('img');
    fireEvent.error(image);

    expect(screen.getByText('Failed to load uploaded image')).toBeInTheDocument();
    expect(
      screen.getByText('Please check the browser console for more details.')
    ).toBeInTheDocument();
  });

  it('displays existing image when provided', () => {
    const existingImage = 'https://example.com/image.jpg';
    render(<ImagePreview {...defaultProps} existingImage={existingImage} />);

    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('src', existingImage);
  });

  it('calls onRemove when clicking remove button on uploaded file', async () => {
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    render(<ImagePreview {...defaultProps} files={[file]} />);

    const removeButton = screen.getByTestId('remove-icon');
    await userEvent.click(removeButton);

    expect(defaultProps.onRemove).toHaveBeenCalledWith(0);
  });

  it('calls onRemoveExisting when clicking remove button on existing image', async () => {
    const onRemoveExisting = vi.fn();
    const existingImage = 'https://example.com/image.jpg';
    render(
      <ImagePreview
        {...defaultProps}
        existingImage={existingImage}
        onRemoveExisting={onRemoveExisting}
      />
    );

    const removeButton = screen.getByTestId('remove-icon');
    await userEvent.click(removeButton);

    expect(onRemoveExisting).toHaveBeenCalled();
  });

  it('displays multiple images in a grid', () => {
    const files = [
      new File(['test1'], 'test1.jpg', { type: 'image/jpeg' }),
      new File(['test2'], 'test2.jpg', { type: 'image/jpeg' }),
    ];
    render(<ImagePreview {...defaultProps} files={files} />);

    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(2);
  });

  it('creates and revokes object URLs for uploaded files', () => {
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    render(<ImagePreview {...defaultProps} files={[file]} />);

    expect(mockCreateObjectURL).toHaveBeenCalledWith(file);

    const image = screen.getByRole('img');
    fireEvent.load(image);

    expect(mockRevokeObjectURL).toHaveBeenCalledWith('mock-url');
  });
});
