import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import { Box, Loader } from '@mantine/core';
import { STORAGE } from '@/constants/storage';
import { DecodedToken } from '@/types/token';
import { AuthForm } from './components/AuthForm';
import { useLoginStore } from './store/useLogin';

export function Auth() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const setCurrentUser = useLoginStore((state) => state.setCurrentUser);

  useEffect(() => {
    const token = localStorage.getItem(STORAGE.accessToken);
    if (token) {
      try {
        const decoded: DecodedToken = jwtDecode(token);
        const isExpired = decoded.exp * 1000 < Date.now();

        if (!isExpired) {
          setCurrentUser({
            name: decoded.name,
            email: decoded.email,
            role: decoded.role,
            id: decoded.id,
          });
          navigate('/admin');
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      }
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  if (isAuthenticated) {
    return (
      <Box display="grid" style={{ placeContent: 'center' }} w="100%" h="100vh">
        <Loader color="blue" />
      </Box>
    );
  }

  return (
    <Box size={420} h="100vh" display="grid" style={{ placeItems: 'center' }}>
      <AuthForm />
    </Box>
  );
}
