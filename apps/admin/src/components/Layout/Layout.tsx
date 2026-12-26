import { LuMoon, LuPanelLeftClose, LuPanelLeftOpen, LuSun } from 'react-icons/lu';
import { Outlet } from 'react-router-dom';
import {
  ActionIcon,
  AppShell,
  Box,
  Burger,
  Flex,
  Text,
  useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { FloatingQueueDock } from '@/components/FloatingQueue/FloatingQueue';
import { FloatingVideoPlayer } from '@/components/FloatingVideoPlayer/FloatingVideoPlayer';
import { UserDropdown } from '@/components/UserDropdown/UserDropdown';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { DetailsQueue } from '@/pages/Emcees/components/DetailsQueue';
import { useSettings } from '@/pages/SiteSettings/store/useSiteSettings';
import { TranscriptionQueue } from '@/pages/Verses/components/TranscriptionQueue';
import { Navbar } from '../NavBar/NavBar';

export function Layout() {
  // These queues need the local dev server; a build drops them and their code.
  const role = useCurrentUserRole();
  const canUseLocalTools = import.meta.env.DEV && role === 'superadmin';
  const [opened, { toggle }] = useDisclosure();
  const { setColorScheme, colorScheme } = useMantineColorScheme();
  const menuCollapsed = useSettings((state) => state.menuCollapsed);
  const setMenuCollapsed = useSettings((state) => state.setMenuCollapsed);

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: menuCollapsed ? 75 : 200,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      styles={{
        main: { transition: 'padding-left 0.5s ease' },
      }}
      padding="md"
    >
      <AppShell.Header>
        <Flex align="center" style={{ height: 60, padding: 16 }} gap={16} justify="space-between">
          <Flex gap={10} align="center">
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
              data-testid="burger-button"
            />
            <Text>Battle Rap PH</Text>
            <Box onClick={() => setMenuCollapsed(!menuCollapsed)} mt="6" visibleFrom="sm">
              {menuCollapsed ? <LuPanelLeftOpen size={20} /> : <LuPanelLeftClose size={20} />}
            </Box>
          </Flex>
          <Flex gap={10} align="center">
            <ActionIcon
              variant="subtle"
              color="blue"
              aria-label="Settings"
              onClick={() => setColorScheme(colorScheme === 'light' ? 'dark' : 'light')}
            >
              {colorScheme === 'light' ? <LuMoon /> : <LuSun />}
            </ActionIcon>

            <UserDropdown />
          </Flex>
        </Flex>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <Navbar onMobileMenuToggle={toggle} />
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>

      <FloatingVideoPlayer />
      {canUseLocalTools && (
        <FloatingQueueDock>
          <DetailsQueue />
          <TranscriptionQueue />
        </FloatingQueueDock>
      )}
    </AppShell>
  );
}
