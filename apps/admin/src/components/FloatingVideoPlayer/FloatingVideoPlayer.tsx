import { LuX } from 'react-icons/lu';
import { ActionIcon, AspectRatio, Flex, Paper, Text } from '@mantine/core';
import { useVideoPlayer } from '@/store/useVideoPlayer';

/** One in-app YouTube player; playing another video replaces the current one. */
export function FloatingVideoPlayer() {
  const video = useVideoPlayer((state) => state.video);
  const close = useVideoPlayer((state) => state.close);

  if (!video) return null;

  return (
    <Paper
      shadow="xl"
      withBorder
      radius="md"
      p="xs"
      pos="fixed"
      bottom={16}
      right={16}
      w="min(400px, calc(100vw - 32px))"
      style={{ zIndex: 300 }}
      role="dialog"
      aria-label={`Playing ${video.title}`}
    >
      <Flex align="center" justify="space-between" gap="xs" mb="xs">
        <Text size="sm" fw={500} truncate>
          {video.title}
        </Text>
        <ActionIcon variant="subtle" color="gray" aria-label="Close video" onClick={close}>
          <LuX />
        </ActionIcon>
      </Flex>
      <AspectRatio ratio={16 / 9}>
        <iframe
          key={video.videoId}
          src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          style={{ border: 0 }}
        />
      </AspectRatio>
    </Paper>
  );
}
