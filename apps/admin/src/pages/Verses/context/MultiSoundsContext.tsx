import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { notifications } from '@mantine/notifications';
import { rememberMultiSounds, useEveryMultiSound } from '@/api/multiSounds';
import {
  createSoundBook,
  EMPTY_SOUND_BOOK,
  type MultiSoundEntry,
  type SoundBook,
} from '@/pages/Verses/lib/multis';
import { getErrorMessage } from '@/utils/handleApiError';

type MultiSoundsContextValue = {
  book: SoundBook;
  /** The entries failed to load, so everything is guessed from its spelling. */
  isUnavailable: boolean;
  remember: (entries: MultiSoundEntry[]) => Promise<void>;
};

const MultiSoundsContext = createContext<MultiSoundsContextValue>({
  book: EMPTY_SOUND_BOOK,
  isUnavailable: false,
  remember: async () => {},
});

async function remember(entries: MultiSoundEntry[]) {
  try {
    await rememberMultiSounds(entries);
  } catch (error) {
    notifications.show({
      title: 'The correction was not remembered',
      message: `The multi itself was kept. ${getErrorMessage(error)}`,
      color: 'red',
    });
  }
}

export function MultiSoundsProvider({ children }: { children: ReactNode }) {
  const { data, isError } = useEveryMultiSound();
  const value = useMemo(
    () => ({
      book: data ? createSoundBook(data) : EMPTY_SOUND_BOOK,
      isUnavailable: isError && !data,
      remember,
    }),
    [data, isError]
  );
  return <MultiSoundsContext.Provider value={value}>{children}</MultiSoundsContext.Provider>;
}

export const useMultiSounds = () => useContext(MultiSoundsContext);
