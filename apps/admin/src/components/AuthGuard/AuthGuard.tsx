import { jwtDecode } from 'jwt-decode';
import { Navigate, useLocation } from 'react-router-dom';
import { STORAGE } from '@/constants/storage';

interface AuthGuardProps {
  children: React.ReactNode;
}

const isAuthenticated = () => {
  const token = localStorage.getItem(STORAGE.accessToken);
  if (!token) {
    return false;
  }

  try {
    const decoded: { exp: number } = jwtDecode(token);
    const isExpired = decoded.exp * 1000 < Date.now();
    if (isExpired) {
      localStorage.removeItem(STORAGE.accessToken);
    }

    return !isExpired;
  } catch {
    localStorage.removeItem(STORAGE.accessToken);
    return false;
  }
};

export function AuthGuard({ children }: AuthGuardProps) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
