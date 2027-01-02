import { Text } from '@mantine/core';
import { useMultiSounds } from '@/pages/Verses/context/MultiSoundsContext';

export function MultiSoundsNotice() {
  const { isUnavailable } = useMultiSounds();
  return isUnavailable ? (
    <Text size="xs" c="orange" role="status">
      The multi sounds could not be loaded, so these are guessed from the spelling only.
    </Text>
  ) : null;
}
