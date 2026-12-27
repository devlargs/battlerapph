import type { GenerateVerseFailure, GenerateVerseStep } from '@/api/generateVerse';

export const STEP_LABELS: Record<GenerateVerseStep, string> = {
  waiting: 'Waiting for its turn',
  downloading: 'Downloading audio',
  transcribing: 'Transcribing',
  saving: 'Saving lines',
};

export const FAILURE_LABELS: Record<GenerateVerseFailure, string> = {
  start: 'Could not start',
  downloading: 'The audio download failed',
  transcribing: 'The transcription failed',
  saving: 'The lines could not be saved',
};
