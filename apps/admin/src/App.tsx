import '@mantine/core/styles.css';

import { Outlet, Route, RouterProvider, Routes } from 'react-router-dom';
import { AppShell, Box, Burger, Flex, MantineProvider, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Navbar } from './components/NavBar/NavBar';
import { router } from './Router';
import { theme } from './theme';

export default function App() {
  const [opened, { toggle }] = useDisclosure();

  return (
    <MantineProvider theme={theme}>
      <RouterProvider router={router} />
    </MantineProvider>
  );
}
