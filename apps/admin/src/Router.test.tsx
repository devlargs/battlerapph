import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Outlet, useLocation, useNavigate, useRoutes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { routes } from './Router';

vi.mock('@/lib/supabase', () => ({ supabase: {} }));
vi.mock('./components/AuthGuard/AuthGuard', () => ({
  AuthGuard: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('./components/Layout/Layout', () => ({ Layout: () => <Outlet /> }));
vi.mock('./pages/Battles', () => ({ Battles: () => <p>Battles page</p> }));
vi.mock('./pages/Events', () => ({ Events: () => <p>Events page</p> }));

function Console() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <>
      <output>{pathname}</output>
      <button onClick={() => navigate(-1)}>Back</button>
      {useRoutes(routes)}
    </>
  );
}

it('leads the former Verses address to Battles, and Back does not return to it', () => {
  render(
    <MemoryRouter initialEntries={['/admin/events', '/admin/verses']} initialIndex={1}>
      <Console />
    </MemoryRouter>
  );
  expect(screen.getByText('Battles page')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('/admin/battles');

  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByText('Events page')).toBeInTheDocument();
});
