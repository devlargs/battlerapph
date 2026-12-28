import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@/test-utils';
import { ImageThumbPreview } from './ImageThumbPreview';

const props = {
  src: 'https://example.com/poster.webp',
  thumbSrc: 'https://example.com/card.webp',
  label: 'Picture of Ahon 1',
};

describe('ImageThumbPreview', () => {
  it('shows the full picture only while hovered', async () => {
    render(<ImageThumbPreview {...props} />);
    const thumb = screen.getByRole('img', { name: props.label });
    expect(thumb.querySelector('img')).toHaveAttribute('src', props.thumbSrc);
    expect(screen.queryByTestId('image-preview')).not.toBeInTheDocument();

    await userEvent.hover(thumb);
    const preview = await screen.findByTestId('image-preview');
    expect(preview.querySelector(`img[src="${props.src}"]`)).toBeInTheDocument();

    await userEvent.unhover(thumb);
    expect(screen.queryByTestId('image-preview')).not.toBeInTheDocument();
  });

  it('shows the preview on keyboard focus', async () => {
    render(<ImageThumbPreview {...props} />);
    await userEvent.tab();
    expect(await screen.findByTestId('image-preview')).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.queryByTestId('image-preview')).not.toBeInTheDocument();
  });

  it('draws nothing when the picture cannot be loaded', () => {
    render(<ImageThumbPreview {...props} />);
    const thumb = screen.getByRole('img', { name: props.label });
    fireEvent.error(thumb.querySelector('img')!);
    expect(thumb).not.toBeInTheDocument();
  });
});
