import { render } from '@testing-library/react';
import { Navigate } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE } from '@/constants/storage';
import { AuthGuard } from './AuthGuard';

const FIXED_TIMESTAMP = 1704067200000;

vi.spyOn(Date, 'now').mockImplementation(() => FIXED_TIMESTAMP);

vi.mock('jwt-decode', () => ({
  jwtDecode: vi.fn((token: string) => {
    switch (token) {
      case 'valid.token.here':
        return { exp: Math.floor(FIXED_TIMESTAMP / 1000) + 3600 };
      case 'expired.token.here':
        return { exp: Math.floor(FIXED_TIMESTAMP / 1000) - 3600 };
      default:
        throw new Error('Invalid token');
    }
  }),
}));

const mockGetItem = vi.fn();
const mockRemoveItem = vi.fn();
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: mockGetItem,
    removeItem: mockRemoveItem,
  },
  writable: true,
});

vi.mock('react-router-dom', () => ({
  Navigate: vi.fn(() => null),
  useLocation: () => ({ pathname: '/test' }),
}));

describe('AuthGuard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders children when user is authenticated with valid token', () => {
    mockGetItem.mockReturnValue('valid.token.here');

    const { container } = render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>
    );

    expect(container).toHaveTextContent('Protected Content');
    expect(Navigate).not.toHaveBeenCalled();
  });

  it('redirects to home when no token is present', () => {
    mockGetItem.mockReturnValue(null);

    render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>
    );

    expect(Navigate).toHaveBeenCalledWith(
      {
        to: '/',
        replace: true,
        state: { from: { pathname: '/test' } },
      },
      undefined
    );
  });

  it('redirects to home when token is expired', () => {
    mockGetItem.mockReturnValue('expired.token.here');

    render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>
    );

    expect(mockRemoveItem).toHaveBeenCalledWith(STORAGE.accessToken);
    expect(Navigate).toHaveBeenCalledWith(
      {
        to: '/',
        replace: true,
        state: { from: { pathname: '/test' } },
      },
      undefined
    );
  });

  it('redirects to home when token is invalid', () => {
    mockGetItem.mockReturnValue('invalid.token');

    render(
      <AuthGuard>
        <div>Protected Content</div>
      </AuthGuard>
    );

    expect(mockRemoveItem).toHaveBeenCalledWith(STORAGE.accessToken);
    expect(Navigate).toHaveBeenCalledWith(
      {
        to: '/',
        replace: true,
        state: { from: { pathname: '/test' } },
      },
      undefined
    );
  });
});
