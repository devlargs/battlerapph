import { useState } from 'react';

/** How long a created row takes to leave the list; its animation is in LeavingRow.module.css. */
const CREATED_ROW_MS = 700;

/** Marks rows of an "Add multiple" list as created and removes each once it has left. */
export function useLeavingRows(remove: (key: string) => void) {
  const [createdKeys, setCreatedKeys] = useState<ReadonlySet<string>>(new Set());

  // A timer, not the animation's end, so the row is removed even if the window is gone.
  const leave = (key: string) => {
    setCreatedKeys((keys) => new Set(keys).add(key));
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        remove(key);
        resolve();
      }, CREATED_ROW_MS);
    });
  };

  return { createdKeys, leave };
}
