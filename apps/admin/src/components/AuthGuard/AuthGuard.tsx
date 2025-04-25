// import { jwtDecode } from 'jwt-decode';
import { Navigate, useLocation } from 'react-router-dom';

interface AuthGuardProps {
  children: React.ReactNode;
}

const isAuthenticated = () => {
  return true; // TODO - uncomment next line and remove this line

  // const token = localStorage.getItem('access_token');
  // if (!token) {
  //   return false;
  // }

  // try {
  //   const decoded: { exp: number } = jwtDecode(token);
  //   const isExpired = decoded.exp * 1000 < Date.now();
  //   return !isExpired;
  // } catch {
  //   return false;
  // }
};

export function AuthGuard({ children }: AuthGuardProps) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
