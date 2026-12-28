import dayjs from 'dayjs';
import { useState } from 'react';
import { battleNameFromTitle, youtubeWatchUrl } from '@battlerapph/utils';
import {
  Anchor,
  Box,
  Button,
  Group,
  Image,
  Loader,
  Switch,
  Table,
  Text,
  Title,
} from '@mantine/core';
import {
  useSetUploadDismissed,
  useYoutubeUploadsQuery,
  type YoutubeUpload,
} from '@/api/youtubeUploads';
import { useTableColumns } from '@/components/Table/tableColumns';
import { BattleFormDrawer } from '@/pages/Battles/components/BattleFormDrawer';
import { useBattle } from '@/pages/Battles/store/useBattle';
import { handleApiError } from '@/utils/handleApiError';

const COLUMNS = [
  { key: 'thumbnail', label: 'Thumbnail' },
  { key: 'title', label: 'Title' },
  { key: 'channel', label: 'Channel' },
  { key: 'published', label: 'Published' },
  { key: 'found', label: 'Found' },
  { key: 'actions', label: 'Actions' },
];

export function YoutubeUploads() {
  const [showDismissed, setShowDismissed] = useState(false);
  const { columnsMenu, isVisible, ...resize } = useTableColumns('youtube-uploads', COLUMNS);
  const {
    data = [],
    isLoading,
    isError,
    refetch,
  } = useYoutubeUploadsQuery({ dismissed: showDismissed });
  const { mutateAsync: setDismissed, isPending, variables } = useSetUploadDismissed();
  const openCreate = useBattle((e) => e.openCreate);

  const onSetDismissed = async (upload: YoutubeUpload) => {
    try {
      await setDismissed({ id: upload.id, dismissed: !showDismissed });
    } catch (error) {
      handleApiError(error);
    }
  };

  const onAddBattle = (upload: YoutubeUpload) =>
    openCreate({
      name: battleNameFromTitle(upload.title),
      youtubeVideoUrls: [youtubeWatchUrl(upload.youtubeId)],
    });

  return (
    <>
      <BattleFormDrawer />
      <Group justify="space-between" mb="xs">
        <Title order={3}>New Uploads</Title>
        <Group>
          <Switch
            label="Show dismissed"
            checked={showDismissed}
            onChange={(e) => setShowDismissed(e.currentTarget.checked)}
          />
          {data.length > 0 && columnsMenu}
        </Group>
      </Group>
      <Text size="sm" c="dimmed" mb="md">
        Battles on the FlipTop and Motus Battle YouTube channels that are not on the site yet.
        Checked every hour.
      </Text>

      {isLoading ? (
        <Loader size="sm" />
      ) : isError ? (
        <Group>
          <Text size="sm">Could not load the uploads.</Text>
          <Button size="xs" variant="default" onClick={() => refetch()}>
            Try again
          </Button>
        </Group>
      ) : data.length === 0 ? (
        <Text size="sm" c="dimmed">
          {showDismissed ? 'No dismissed uploads.' : 'No new uploads.'}
        </Text>
      ) : (
        <Box style={{ overflowX: 'auto' }}>
          <Table striped highlightOnHover withTableBorder {...resize.tableProps}>
            <Table.Thead>
              <Table.Tr>
                {COLUMNS.filter((column) => isVisible(column.key)).map((column) => (
                  <Table.Th key={column.key} {...resize.thProps(column.key)}>
                    {column.label}
                    {resize.handle(column.key, column.label)}
                  </Table.Th>
                ))}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.map((upload) => (
                <Table.Tr key={upload.id}>
                  {isVisible('thumbnail') && (
                    <Table.Td>
                      <Image src={upload.thumbnailUrl} alt="" w={120} radius="sm" loading="lazy" />
                    </Table.Td>
                  )}
                  {isVisible('title') && (
                    <Table.Td>
                      <Anchor
                        size="sm"
                        href={youtubeWatchUrl(upload.youtubeId)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {upload.title}
                      </Anchor>
                    </Table.Td>
                  )}
                  {isVisible('channel') && <Table.Td>{upload.channelName}</Table.Td>}
                  {isVisible('published') && (
                    <Table.Td>{dayjs(upload.publishedAt).format('MMM D, YYYY')}</Table.Td>
                  )}
                  {isVisible('found') && (
                    <Table.Td>{dayjs(upload.firstSeenAt).format('MMM D, YYYY h:mm A')}</Table.Td>
                  )}
                  {isVisible('actions') && (
                    <Table.Td>
                      <Group gap="xs" wrap="nowrap">
                        {!showDismissed && (
                          <Button size="xs" onClick={() => onAddBattle(upload)}>
                            Add battle
                          </Button>
                        )}
                        <Button
                          size="xs"
                          variant="default"
                          loading={isPending && variables?.id === upload.id}
                          onClick={() => onSetDismissed(upload)}
                        >
                          {showDismissed ? 'Restore' : 'Dismiss'}
                        </Button>
                      </Group>
                    </Table.Td>
                  )}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Box>
      )}
    </>
  );
}
