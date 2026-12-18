import { notifications } from '@mantine/notifications';

/**
 * Sentences for the stable error keys the SQL functions and triggers raise
 * (`raise exception '<key>: …'`). Anything not listed falls back to the text
 * after the key.
 */
const ERROR_KEYS: Record<string, string | ((detail: string) => string)> = {
  battle_not_found: 'Battle not found.',
  battle_name_required: 'A battle needs a name.',
  battle_name_taken: 'A battle with that name already exists.',
  battle_emcee_count: 'The number of emcees does not match the battle type.',
  battle_emcee_duplicate: 'An emcee appears twice in this battle.',
  battle_promo_winners: 'Promo battles cannot have winners.',
  battle_winner_count: 'The number of winners does not match the battle type.',
  battle_winner_not_emcee: 'Every winner must be one of the battle emcees.',
  battle_youtube_required: 'A battle needs at least one YouTube video.',
  battle_part_winners: 'The result goes on part 1. A later part cannot have winners.',
  battle_part_event:
    'A part must be in the same event, on the same date, as its part 1. Rematches are separate battles.',
  battle_part_event_date: 'Parts need an event with a date.',
  battle_part_chain: 'Pick the part 1 battle. A part cannot have parts of its own.',
  battle_part_self: 'A battle cannot be a part of itself.',
  battle_part_number: 'A part needs part 1 and a part number of 2 or more.',
  battle_part_not_found: 'That part 1 battle no longer exists.',
  battle_part_main_moved: "Unlink this battle's parts before moving it to another event.",
  battle_youtube_invalid: 'Use YouTube links of the form https://www.youtube.com/watch?v=…',
  battle_verses_invalid: 'The verse lines are invalid.',
  battle_verses_stale:
    'These verses were changed somewhere else since you opened them. Reload to get the latest version.',
  battle_judging_promo: 'Promo battles cannot have judging.',
  battle_judging_invalid: 'The judging entries are invalid.',
  battle_judging_content: 'Please enter judge content',
  battle_judging_vote_count: (detail) => {
    const votes = Number(detail.match(/exactly (\d+)/)?.[1]);
    if (!votes) {
      return 'Please select the right number of emcees';
    }
    return `Please select exactly ${votes} ${votes === 1 ? 'emcee' : 'emcees'}`;
  },
  battle_judging_battler: 'Judge cannot be the same as battler',
  battle_judging_duplicate: 'This judge is already added',
  battle_judging_unknown_judge: 'Please select a judge or enter judge name',
  profile_role_locked: 'Only a superadmin may change a role.',
  profile_role_self: 'You cannot change your own role.',
  profile_locked: 'This profile cannot be changed that way.',
};

const SESSION_EXPIRED = 'Your session has expired. Please sign in again.';

interface PostgrestLikeError {
  code?: string;
  message?: string;
  details?: string | null;
  hint?: string | null;
  status?: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** `Key (name)=(Loonie) already exists.` -> `"Loonie" already exists.` */
const describeUniqueViolation = (details?: string | null) => {
  const match = details?.match(/Key \((.+?)\)=\((.+?)\) already exists/);
  return match ? `"${match[2]}" already exists.` : 'That record already exists.';
};

/**
 * Turns anything a Supabase call can throw (PostgREST errors, raised SQL
 * exceptions, auth and edge-function errors, our own validation errors) into
 * one readable sentence.
 */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (!error) {
    return fallback;
  }

  if (typeof error === 'string') {
    return error;
  }

  if (!isRecord(error)) {
    return fallback;
  }

  const { code, message, details } = error as PostgrestLikeError;
  const text = typeof message === 'string' ? message : '';

  const keyMatch = text.match(/^([a-z]+(?:_[a-z]+)+):\s*(.*)$/s);
  if (keyMatch) {
    const sentence = ERROR_KEYS[keyMatch[1]];
    if (typeof sentence === 'function') {
      return sentence(keyMatch[2] ?? '');
    }
    return sentence ?? keyMatch[2] ?? fallback;
  }

  switch (code) {
    case '23505':
      return describeUniqueViolation(details);
    case '23503':
      return 'This record is still used elsewhere (for example by a battle or an event), so it cannot be removed or changed that way.';
    case '23502':
      return 'A required field is missing.';
    case '42501':
      return 'You do not have permission to do that.';
    case 'PGRST116':
      return 'Not found, or you do not have permission to change it.';
    case 'PGRST301':
    case 'PGRST303':
      return SESSION_EXPIRED;
    default:
      break;
  }

  if (/jwt expired|invalid jwt/i.test(text)) {
    return SESSION_EXPIRED;
  }

  return text || fallback;
}

/** Shows the error as a red toast. */
export function handleApiError(error: unknown, fallbackMessage = 'Something went wrong') {
  const title = getErrorMessage(error, fallbackMessage);

  notifications.clean();
  notifications.show({
    title,
    message: '',
    color: 'red',
    position: 'top-right',
  });
}
