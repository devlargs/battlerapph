import { create } from 'zustand';
import {
  generateBattleVerse,
  GenerateVerseError,
  type GenerateVerseFailure,
  type GenerateVerseStep,
} from '@/api/generateVerse';
import { getErrorMessage } from '@/utils/handleApiError';

export interface GenerateVerseRun {
  battleId: string;
  battleName: string;
  status: 'running' | 'done' | 'failed';
  /** The step in progress while running. */
  step: GenerateVerseStep;
  /** When that step began, for the elapsed time. */
  stepStartedAt: number;
  failedAt?: GenerateVerseFailure;
  message?: string;
  lineCount?: number;
}

interface GenerateVerseStore {
  /** The one generation the console runs at a time, kept until it is dismissed. */
  run: GenerateVerseRun | null;
  start: (battle: { id: string; name: string }) => Promise<void>;
  /** Stops the download or transcription; nothing has been saved by then. */
  stop: () => void;
  close: () => void;
}

let controller: AbortController | null = null;

// Marked pure so a production build, where nothing renders the button, drops the store.
export const useGenerateVerse = /* @__PURE__ */ create<GenerateVerseStore>((set, get) => ({
  run: null,
  start: async (battle) => {
    if (get().run?.status === 'running') {
      return;
    }
    const abort = new AbortController();
    controller = abort;
    const update = (changes: Partial<GenerateVerseRun>) => {
      const run = get().run;
      if (run && controller === abort) {
        set({ run: { ...run, ...changes } });
      }
    };
    set({
      run: {
        battleId: battle.id,
        battleName: battle.name,
        status: 'running',
        step: 'downloading',
        stepStartedAt: Date.now(),
      },
    });

    try {
      const { lineCount } = await generateBattleVerse(battle, {
        signal: abort.signal,
        onStep: (step) => update({ step, stepStartedAt: Date.now() }),
      });
      update({ status: 'done', lineCount });
    } catch (error) {
      if (abort.signal.aborted) {
        if (controller === abort) {
          set({ run: null });
        }
        return;
      }
      update({
        status: 'failed',
        failedAt: error instanceof GenerateVerseError ? error.failedAt : 'start',
        message: getErrorMessage(error),
      });
    }
  },
  stop: () => controller?.abort(),
  close: () => {
    if (get().run?.status !== 'running') {
      set({ run: null });
    }
  },
}));
