import { useForm } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Anchor, Box, Button, Paper, PasswordInput, Text, TextInput, Title } from '@mantine/core';
import { signIn } from '@/api/auth';
import { handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function AuthForm() {
  const { mutateAsync, isPending } = useMutation({
    mutationFn: ({ emailAddress, password }: { emailAddress: string; password: string }) =>
      signIn(emailAddress, password),
  });
  const navigate = useNavigate();

  const form = useForm({
    defaultValues: { emailAddress: '', password: '' },
    onSubmit: async ({ value }) => {
      try {
        await mutateAsync(value);
        showSuccessToast('Login Successful');
        navigate('/admin');
      } catch (error) {
        handleApiError(error);
      }
    },
  });

  return (
    <Box>
      <Title ta="center">Battle Rap PH Admin</Title>
      <Text c="dimmed" size="sm" ta="center" mt={5}>
        Do not have an account yet?{' '}
        <Anchor size="sm" component="button">
          Create account
        </Anchor>
      </Text>

      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <form.Field
            name="emailAddress"
            children={(field) => (
              <TextInput
                label="Email"
                placeholder="user@battlerapph.com"
                required
                id={field.name}
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Field
            name="password"
            children={(field) => (
              <PasswordInput
                label="Password"
                placeholder="Your password"
                required
                mt="md"
                id={field.name}
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />

          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
            children={([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                fullWidth
                data-disabled={isPending || !canSubmit}
                mt="xl"
                loading={isPending}
              >
                {isSubmitting ? 'Checking Credentials' : 'Sign in'}
              </Button>
            )}
          />
        </form>
      </Paper>
    </Box>
  );
}
