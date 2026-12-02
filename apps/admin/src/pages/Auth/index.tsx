import { Navigate } from 'react-router-dom';
import { Box, Loader } from '@mantine/core';
import { AuthForm } from './components/AuthForm';
import { useLoginStore } from './store/useLogin';

export function Auth() {
  const status = useLoginStore((state) => state.status);

  if (status === 'loading') {
    return (
      <Box display="grid" style={{ placeContent: 'center' }} w="100%" h="100vh">
        <Loader color="blue" />
      </Box>
    );
  }

  if (status === 'signed-in') {
    return <Navigate to="/admin" replace />;
  }

  return (
    <Box size={420} h="100vh" display="grid" style={{ placeItems: 'center' }}>
      <AuthForm />
    </Box>
  );
}
