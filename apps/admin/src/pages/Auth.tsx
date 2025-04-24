import { useNavigate } from 'react-router-dom';
import { Anchor, Box, Button, Paper, PasswordInput, Text, TextInput, Title } from '@mantine/core';

export function Auth() {
  const navigate = useNavigate();

  return (
    <Box size={420} h="100vh" display="grid" style={{ placeItems: 'center' }}>
      <Box>
        <Title ta="center">Battle Rap PH Admin</Title>
        <Text c="dimmed" size="sm" ta="center" mt={5}>
          Do not have an account yet?{' '}
          <Anchor size="sm" component="button">
            Create account
          </Anchor>
        </Text>

        <Paper withBorder shadow="md" p={30} mt={30} radius="md">
          <TextInput label="Email" placeholder="user@battlerapph.com" required />
          <PasswordInput label="Password" placeholder="Your password" required mt="md" />
          {/* <Group justify="space-between" mt="lg">
            <Checkbox label="Remember me" />
            <Anchor component="button" size="sm">
              Forgot password?
            </Anchor>
          </Group> */}
          <Button fullWidth mt="xl" onClick={() => navigate('/admin')}>
            Sign in
          </Button>
        </Paper>
      </Box>
    </Box>
  );
}
