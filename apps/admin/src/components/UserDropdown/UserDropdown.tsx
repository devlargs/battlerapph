import { TbLogout2 } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { Avatar, Box, Divider, Menu, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { STORAGE } from '@/constants/storage';
import { useLoginStore } from '@/pages/Auth/store/useLogin';
import { getUserInitials } from '@/utils/getUserInitials';

export const UserDropdown = () => {
  const currentUser = useLoginStore((state) => state.currentUser);
  const setCurrentUser = useLoginStore((state) => state.setCurrentUser);
  const navigate = useNavigate();

  return (
    <Menu width={200} shadow="md">
      <Menu.Target>
        <Avatar data-testid="user-avatar" radius="xl" color="cyan" style={{ cursor: 'pointer' }}>
          {getUserInitials(currentUser?.name || '')}
        </Avatar>
      </Menu.Target>

      <Menu.Dropdown>
        <Text p="xs" size="sm">
          Hi, {currentUser?.name}
        </Text>
        <Divider />
        <Menu.Item
          onClick={() => {
            modals.openConfirmModal({
              title: 'Confirm Logout',
              centered: true,
              children: <Box>Are you sure you want to logout?</Box>,
              confirmProps: { color: 'red' },
              labels: { confirm: 'Yes', cancel: 'No' },
              onConfirm: () => {
                localStorage.removeItem(STORAGE.accessToken);
                setCurrentUser(null);
                navigate('/');
              },
              withCloseButton: false,
            });
          }}
          leftSection={<TbLogout2 size={14} />}
          component="a"
          target="_blank"
        >
          Logout
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
};
