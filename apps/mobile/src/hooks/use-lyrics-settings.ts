import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_LYRICS_SETTINGS,
  LYRICS_STORAGE_KEYS,
  clampFontScale,
  clampMcFilter,
  parseStoredSettings,
  type LyricsSettings,
} from '#/lib/lyrics-settings';

const KEYS = Object.keys(LYRICS_STORAGE_KEYS) as (keyof LyricsSettings)[];

export async function loadLyricsSettings(artistCount: number): Promise<LyricsSettings> {
  const pairs = await AsyncStorage.multiGet(KEYS.map((key) => LYRICS_STORAGE_KEYS[key]));
  const raw = Object.fromEntries(KEYS.map((key, index) => [key, pairs[index]?.[1] ?? null]));
  return parseStoredSettings(raw, artistCount);
}

export function useLyricsSettings(artistCount: number) {
  const [settings, setSettings] = useState(DEFAULT_LYRICS_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadLyricsSettings(artistCount)
      .then((stored) => {
        if (!cancelled) setSettings(stored);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [artistCount]);

  const update = useCallback(
    <K extends keyof LyricsSettings>(key: K, value: LyricsSettings[K]) => {
      const next =
        key === 'fontScale'
          ? clampFontScale(value as number)
          : key === 'mcFilter'
            ? clampMcFilter(value as LyricsSettings['mcFilter'], artistCount)
            : value;
      setSettings((current) => ({ ...current, [key]: next }));
      void AsyncStorage.setItem(LYRICS_STORAGE_KEYS[key], JSON.stringify(next)).catch(() => undefined);
    },
    [artistCount]
  );

  return { settings, loaded, update };
}
