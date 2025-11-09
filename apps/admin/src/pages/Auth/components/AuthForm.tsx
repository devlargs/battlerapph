import { useForm } from '@tanstack/react-form';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import { Anchor, Box, Button, Paper, PasswordInput, Text, TextInput, Title } from '@mantine/core';
import { STORAGE } from '@/constants/storage';
import { LoginUserInput, useLoginUserMutation } from '@/graphql/generated/types';
import { DecodedToken } from '@/types/token';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useLoginStore } from '../store/useLogin';

export function AuthForm() {
  const { mutateAsync, isPending } = useLoginUserMutation();
  const navigate = useNavigate();
  const setCurrentUser = useLoginStore((state) => state.setCurrentUser);

  const loginUserInput: LoginUserInput = {
    emailAddress: '',
    password: '',
  };

  const form = useForm({
    defaultValues: loginUserInput,
    onSubmit: async ({ value }) => {
      try {
        const data = await mutateAsync({
          input: value,
        });
        const token = data.loginUser.token;
        const { name, email, role, id } = jwtDecode<DecodedToken>(token);

        setCurrentUser({ name, email, role, id });
        localStorage.setItem(STORAGE.accessToken, token);
        showSuccessToast('Login Successful');
        navigate('/admin');
      } catch (error) {
        handleGraphQLError(error);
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
