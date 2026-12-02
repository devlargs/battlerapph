import { Navigate, useLocation } from 'react-router-dom';
import { Box, Loader } from '@mantine/core';
import { useLoginStore } from '@/pages/Auth/store/useLogin';

interface AuthGuardProps {
  children: React.ReactNode;
}

/** Renders the admin pages only for a signed-in admin (the session is restored in App). */
export function AuthGuard({ children }: AuthGuardProps) {
  const location = useLocation();
  const status = useLoginStore((state) => state.status);

  if (status === 'loading') {
    return (
      <Box display="grid" style={{ placeContent: 'center' }} w="100%" h="100vh">
        <Loader color="blue" />
      </Box>
    );
  }

  if (status === 'signed-out') {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
