import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test-utils';
import { ImageCardHover } from './ImageCardHover';

describe('ImageCardHover', () => {
  const defaultProps = {
    src: 'https://example.com/image.jpg',
  };

  it('renders without crashing', () => {
    render(<ImageCardHover {...defaultProps} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('renders with default box size', () => {
    render(<ImageCardHover {...defaultProps} />);
    const image = screen.getByRole('img');
    expect(image).toHaveStyle({
      width: '20px',
      height: 'calc(1.25rem * var(--mantine-scale))',
    });
  });

  it('renders with custom box size', () => {
    const boxSize = 40;
    render(<ImageCardHover {...defaultProps} boxSize={boxSize} />);
    const image = screen.getByRole('img');
    expect(image).toHaveStyle({
      width: `${boxSize}px`,
      height: `calc(${boxSize / 16}rem * var(--mantine-scale))`,
    });
  });

  it('displays the image with correct source', () => {
    render(<ImageCardHover {...defaultProps} />);
    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('src', defaultProps.src);
  });

  it('has cursor pointer style on thumbnail', () => {
    render(<ImageCardHover {...defaultProps} />);
    const image = screen.getByRole('img');
    expect(image).toHaveStyle({ cursor: 'pointer' });
  });
});
