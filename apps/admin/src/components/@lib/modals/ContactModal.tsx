import { Badge, Box, Group, Modal, Text } from '@mantine/core';
import { useContact } from '@/pages/Contacts/store/useContact';
import { formatDate } from '@/utils/global';

export function ContactModal() {
  const opened = useContact((e) => e.openModal);
  const selectedContact = useContact((e) => e.selectedContact);
  const reset = useContact((e) => e.resetContactStore);

  if (!selectedContact) return null;

  const fullName = `${selectedContact.firstName} ${selectedContact.lastName}`.trim();

  return (
    <Modal
      withCloseButton={false}
      opened={opened}
      onClose={reset}
      size="md"
      radius={0}
      transitionProps={{ transition: 'fade', duration: 200 }}
      title="Contact Details"
    >
      <Box>
        <Group mb="md">
          <Badge color={selectedContact.archived ? 'red' : 'green'} variant="light" size="sm">
            {selectedContact.archived ? 'Archived' : 'Active'}
          </Badge>
        </Group>

        <Box mb="md">
          <Text size="sm" fw={500} mb="xs">
            Full Name
          </Text>
          <Text size="sm" c="dimmed">
            {fullName || 'N/A'}
          </Text>
        </Box>

        <Box mb="md">
          <Text size="sm" fw={500} mb="xs">
            Email Address
          </Text>
          <Text size="sm" c="dimmed">
            {selectedContact.emailAddress || 'N/A'}
          </Text>
        </Box>

        <Box mb="md">
          <Text size="sm" fw={500} mb="xs">
            Message
          </Text>
          <Text size="sm" c="dimmed" style={{ whiteSpace: 'pre-wrap' }}>
            {selectedContact.concern || 'N/A'}
          </Text>
        </Box>

        <Group grow>
          <Box>
            <Text size="sm" fw={500} mb="xs">
              Created
            </Text>
            <Text size="sm" c="dimmed">
              {formatDate(selectedContact.createdAt)}
            </Text>
          </Box>

          <Box>
            <Text size="sm" fw={500} mb="xs">
              Updated
            </Text>
            <Text size="sm" c="dimmed">
              {formatDate(selectedContact.updatedAt)}
            </Text>
          </Box>
        </Group>
      </Box>
    </Modal>
  );
}
