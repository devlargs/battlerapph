import { Box, Group, Modal, Text } from '@mantine/core';
import { useSiteSettings } from '@/store/useSiteSettingsData';
import { formatSettingName } from '@/utils/formatSettingName';
import { formatDate } from '@/utils/global';

export function ViewSiteSettingModal() {
  const opened = useSiteSettings((e) => e.openViewModal);
  const selectedSiteSetting = useSiteSettings((e) => e.selectedSiteSetting);
  const reset = useSiteSettings((e) => e.resetSiteSettingsStore);

  if (!selectedSiteSetting) return null;

  return (
    <Modal
      withCloseButton={false}
      opened={opened}
      onClose={reset}
      size="lg"
      radius={0}
      transitionProps={{ transition: 'fade', duration: 200 }}
      title="Site Setting Details"
    >
      <Box>
        <Box mb="md">
          <Text size="sm" fw={500} mb="xs">
            Type
          </Text>
          <Text size="sm" c="dimmed">
            {formatSettingName(selectedSiteSetting.type) || 'N/A'}
          </Text>
        </Box>

        <Box mb="md">
          <Text size="sm" fw={500} mb="xs">
            Content
          </Text>
          <Box
            size="sm"
            c="dimmed"
            style={{
              border: '1px solid #e9ecef',
              borderRadius: '4px',
              padding: '12px',
              backgroundColor: '#f8f9fa',
              maxHeight: '400px',
              overflow: 'auto',
            }}
            dangerouslySetInnerHTML={{ __html: selectedSiteSetting.content || 'No content' }}
          />
        </Box>

        <Group grow>
          <Box>
            <Text size="sm" fw={500} mb="xs">
              Created
            </Text>
            <Text size="sm" c="dimmed">
              {formatDate(selectedSiteSetting.createdAt)}
            </Text>
          </Box>

          <Box>
            <Text size="sm" fw={500} mb="xs">
              Updated
            </Text>
            <Text size="sm" c="dimmed">
              {formatDate(selectedSiteSetting.updatedAt)}
            </Text>
          </Box>
        </Group>
      </Box>
    </Modal>
  );
}
