export type TimeStore = {
  get: () => number;
  set: (seconds: number) => void;
  subscribe: (listener: () => void) => () => void;
};

export function createTimeStore(initial = 0): TimeStore {
  let current = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => current,
    set: (seconds) => {
      if (seconds === current) return;
      current = seconds;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
