import { useState } from 'react';
import { extractYoutubePlaylistId } from '@battlerapph/utils';
import { Alert, Button, Group, List, Stack, TextInput } from '@mantine/core';
import type { useReadPlaylist } from '@/api/battles';
import { getErrorMessage } from '@/utils/handleApiError';
import { playlistBattles, type LeftOutVideo } from '../lib/lineup';
import { useAddBattles } from '../store/useAddBattles';

interface PlaylistFieldProps {
  playlist: ReturnType<typeof useReadPlaylist>;
  disabled: boolean;
}

/** Adds the battles of a YouTube playlist to the list; nothing is saved. */
export function PlaylistField({ playlist, disabled }: PlaylistFieldProps) {
  const { mutateAsync: readPlaylist, isPending } = playlist;
  const url = useAddBattles((e) => e.playlistUrl);
  const setUrl = useAddBattles((e) => e.setPlaylistUrl);
  const addDrafts = useAddBattles((e) => e.addDrafts);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    title: string;
    added: number;
    leftOut: LeftOutVideo[];
  } | null>(null);

  const read = async () => {
    const playlistId = extractYoutubePlaylistId(url);
    setResult(null);
    if (!playlistId) {
      setError('This is not a YouTube playlist link');
      return;
    }
    setError('');
    try {
      const { title, videos, usedIds } = await readPlaylist(playlistId);
      const { battles, leftOut } = playlistBattles(
        videos,
        usedIds,
        useAddBattles.getState().drafts
      );
      addDrafts(battles);
      setUrl('');
      setResult({ title, added: battles.length, leftOut });
    } catch (readError) {
      setError(getErrorMessage(readError));
    }
  };

  return (
    <Stack gap="sm">
      <Group gap="sm" align="flex-start">
        <TextInput
          aria-label="Playlist link"
          description="Every battle in the playlist is added to the list for you to check."
          placeholder="https://www.youtube.com/playlist?list=…"
          inputWrapperOrder={['input', 'error', 'description']}
          flex="1 1 260px"
          disabled={disabled || isPending}
          value={url}
          error={error || undefined}
          onChange={(e) => {
            setUrl(e.currentTarget.value);
            setError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && url.trim()) void read();
          }}
        />
        <Button
          variant="light"
          loading={isPending}
          disabled={disabled || !url.trim()}
          onClick={read}
        >
          Get battles
        </Button>
      </Group>
      {result && (
        <Alert
          color={result.added > 0 ? 'green' : 'yellow'}
          role="status"
          title={`${result.title}: ${result.added} ${result.added === 1 ? 'battle' : 'battles'} added to the list`}
        >
          {result.leftOut.length > 0 && (
            <>
              Left out:
              <List size="sm">
                {result.leftOut.map(({ id, title, reason }, index) => (
                  <List.Item key={`${id}-${index}`}>
                    {title} ({reason})
                  </List.Item>
                ))}
              </List>
            </>
          )}
        </Alert>
      )}
    </Stack>
  );
}
