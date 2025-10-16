import { jwtDecode } from 'jwt-decode';
import { Navigate, useLocation } from 'react-router-dom';
import { STORAGE } from '@/constants/storage';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { DecodedToken } from '@/types/token';

interface AuthGuardProps {
  children: React.ReactNode;
}

const isAuthenticated = () => {
  const setCurrentUser = useLoginStore((state) => state.setCurrentUser);
  const currentUser = useLoginStore((state) => state.currentUser);

  const token = localStorage.getItem(STORAGE.accessToken);
  if (!token) {
    return false;
  }

  try {
    const decoded: DecodedToken = jwtDecode(token);
    const isExpired = decoded.exp * 1000 < Date.now();

    if (isExpired) {
      localStorage.removeItem(STORAGE.accessToken);
      if (currentUser) {
        setCurrentUser(null);
      }
    }

    if (!currentUser) {
      setCurrentUser({
        name: decoded.name,
        email: decoded.email,
        id: decoded.id,
        role: decoded.role,
      });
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
