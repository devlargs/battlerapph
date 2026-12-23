import { useEffect } from 'react';
import { usePathname } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { isBattlePath } from '#/lib/battle-screen';

export function usePortraitOutsideBattles(): void {
  const pathname = usePathname();
  const onBattle = isBattlePath(pathname);

  useEffect(() => {
    const lock = onBattle
      ? ScreenOrientation.unlockAsync()
      : ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    lock.catch(() => undefined);
  }, [onBattle]);
}
