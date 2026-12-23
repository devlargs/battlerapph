import { useState, type Dispatch, type SetStateAction } from 'react';

export function useSyncedState<T>(source: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState(source);
  const [previousSource, setPreviousSource] = useState(source);
  if (!Object.is(previousSource, source)) {
    setPreviousSource(source);
    setValue(source);
  }
  return [value, setValue];
}
