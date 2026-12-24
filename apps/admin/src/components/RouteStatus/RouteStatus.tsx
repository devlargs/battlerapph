import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Box, Button, Code, Group, Stack, Text, Title } from '@mantine/core';

interface RouteStatusProps {
  status: string;
  title: string;
  description: string;
  detail: string;
  actions: ReactNode;
  standalone?: boolean;
}

/** Shared layout of the console's not-found and crash screens. */
export function RouteStatus({
  status,
  title,
  description,
  detail,
  actions,
  standalone = false,
}: RouteStatusProps) {
  const body = (
    <Stack gap="md" maw={560} py={standalone ? 0 : 'xl'}>
      <Text ff="monospace" fz="sm" c="dimmed" fw={600}>
        {status}
      </Text>
      <Title order={1} fz={{ base: 28, sm: 34 }} lh={1.15} style={{ overflowWrap: 'anywhere' }}>
        {title}
      </Title>
      <Text c="dimmed">{description}</Text>
      <Code block style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {detail}
      </Code>
      <Group gap="sm" mt="xs">
        {actions}
      </Group>
    </Stack>
  );

  if (!standalone) {
    return body;
  }

  return (
    <Box
      mih="100vh"
      p={{ base: 'md', sm: 'xl' }}
      style={{ display: 'flex', flexDirection: 'column' }}
    >
      <Text fw={600}>Battle Rap PH Admin</Text>
      <Box style={{ flex: 1, display: 'flex', alignItems: 'center' }}>{body}</Box>
    </Box>
  );
}

function GoBackButton() {
  const navigate = useNavigate();
  if (typeof window !== 'undefined' && window.history.length <= 1) {
    return null;
  }
  return (
    <Button variant="default" onClick={() => navigate(-1)}>
      Go back
    </Button>
  );
}

interface NotFoundProps {
  standalone?: boolean;
}

/** Shown for an address that matches no route; inside the console unless `standalone`. */
export function NotFound({ standalone = false }: NotFoundProps) {
  const { pathname, search } = useLocation();

  return (
    <RouteStatus
      standalone={standalone}
      status="404"
      title="Page not found"
      description="Nothing in the console lives at this address. The link may be old, or the item it pointed to was removed."
      detail={`${pathname}${search}`}
      actions={
        <>
          <GoBackButton />
          <Button component={Link} to="/admin">
            {standalone ? 'Open the console' : 'Open Emcees'}
          </Button>
        </>
      }
    />
  );
}
