import { create } from 'zustand';

/** The queues of the local console that have a floating button and a panel. */
export type FloatingQueueId = 'transcription' | 'details';

/** The panels open over the same corner of the page, so at most one is open. */
export const useFloatingQueue = /* @__PURE__ */ create<{ open: FloatingQueueId | null }>(() => ({
  open: null,
}));

export function openPanel(id: FloatingQueueId) {
  useFloatingQueue.setState({ open: id });
}

export function closePanel(id: FloatingQueueId) {
  useFloatingQueue.setState((state) => (state.open === id ? { open: null } : state));
}
