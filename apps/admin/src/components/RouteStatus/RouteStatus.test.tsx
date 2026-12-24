import '@testing-library/jest-dom';

import { NotFound, RouteError } from '.';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { MantineProvider } from '@mantine/core';

function Boom(): never {
  throw new Error('Cannot read properties of undefined');
}

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/admin', element: <div>Console</div>, errorElement: <RouteError /> },
      { path: '/admin/broken', element: <Boom />, errorElement: <RouteError /> },
      { path: '/admin/*', element: <NotFound /> },
      { path: '*', element: <NotFound standalone /> },
    ],
    { initialEntries: [path] }
  );
  return render(
    <MantineProvider>
      <RouterProvider router={router} />
    </MantineProvider>
  );
}

describe('RouteStatus', () => {
  it('names the missed console address and links to Emcees', () => {
    renderAt('/admin/does-not-exist');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByText('/admin/does-not-exist')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open Emcees' })).toHaveAttribute('href', '/admin');
    expect(screen.queryByText(/Unexpected Application Error/)).not.toBeInTheDocument();
  });

  it('shows the standalone not-found screen outside the console', () => {
    renderAt('/emcess?x=1');
    expect(screen.getByText('Battle Rap PH Admin')).toBeInTheDocument();
    expect(screen.getByText('/emcess?x=1')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open the console' })).toBeInTheDocument();
  });

  it('shows the crash screen with the error message', () => {
    renderAt('/admin/broken');
    expect(screen.getByRole('heading', { name: 'This page hit an error' })).toBeInTheDocument();
    expect(screen.getByText('Cannot read properties of undefined')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the console' })).toBeInTheDocument();
  });

  it('shows the not-found screen for a 404 route error', () => {
    const router = createMemoryRouter(
      [{ path: '/', element: <div>Sign in</div>, errorElement: <RouteError /> }],
      { initialEntries: ['/nowhere'] }
    );
    render(
      <MantineProvider>
        <RouterProvider router={router} />
      </MantineProvider>
    );
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByText('/nowhere')).toBeInTheDocument();
  });
});
