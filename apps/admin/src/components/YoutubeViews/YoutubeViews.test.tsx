import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { YoutubeViews } from './YoutubeViews';

describe('YoutubeViews', () => {
  it.each([
    [4321321, '4.3m', '4,321,321'],
    [64200000, '64.2m', '64,200,000'],
  ])('shows the exact count of %i on hover', async (views, short, exact) => {
    render(
      <MantineProvider>
        <YoutubeViews views={views} />
      </MantineProvider>
    );
    expect(screen.queryByText(exact)).toBeNull();

    fireEvent.mouseEnter(screen.getByText(short));
    expect(await screen.findByRole('tooltip')).toHaveTextContent(exact);
    expect(screen.getByText(short)).toBeInTheDocument();
  });

  it('shows 0 when no views are recorded', async () => {
    render(
      <MantineProvider>
        <YoutubeViews views={null} />
      </MantineProvider>
    );
    fireEvent.mouseEnter(screen.getByText('0'));
    expect(await screen.findByRole('tooltip')).toHaveTextContent(/^0$/);
  });
});
