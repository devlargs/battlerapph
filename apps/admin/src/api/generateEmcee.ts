/**
 * Generate Details: fills in an emcee's blank details from the web. The search
 * runs on this machine, behind the dev server's `/__dev/generate-emcee`
 * (dev/generate-emcee-plugin.mjs). What is certain enough is saved like the
 * emcee form saves it.
 *
 * Only the locally running console reaches this module; a built console has
 * neither the button nor the endpoint.
 */
import {
  acceptDetails,
  GENERATED_FIELDS,
  type GeneratedDetails,
  type GeneratedField,
} from '@/lib/generatedEmcee';
import { readNdjson } from '@/lib/ndjson';
import { supabase } from '@/lib/supabase';
import { unwrap } from './client';
import { emceeKeys, emceeListFields, fetchEmcee, saveEmcee, type Emcee } from './emcees';
import { applySavedRecord } from './listCache';

const ENDPOINT = '/__dev/generate-emcee';
const NO_SERVICE =
  'The local search service does not answer. Check that `npm run admin` is running.';
const SERVICE_BUSY = 'The local search service is still busy with another emcee.';
const GONE = 'This emcee no longer exists.';

/** What Claude is doing. `target` is the search text or the address of the page. */
export interface GenerateEmceeProgress {
  step: 'starting' | 'searching' | 'reading' | 'saving';
  target?: string;
}

export interface GenerateEmceeOptions {
  onProgress?: (progress: GenerateEmceeProgress) => void;
  /** Stops the search. Nothing has been saved by then. */
  signal?: AbortSignal;
}

/**
 * The local service is gone, restarting or still busy. That says nothing about
 * the emcee, so it can simply be tried again.
 */
export class SearchUnavailableError extends Error {}

type SearchLine =
  | { step: 'searching' | 'reading'; target?: string }
  | { step: 'done'; details: GeneratedDetails }
  | { step: 'error'; message?: string };

/** Battle names tell apart emcees whose alias is a common name. */
async function fetchBattleNames(emceeId: string): Promise<string[]> {
  const rows = unwrap(
    await supabase
      .from('battles')
      .select('name, battle_emcees!inner(emcee_id)')
      .eq('battle_emcees.emcee_id', emceeId)
      .order('created_at', { ascending: false })
      .limit(10)
  ) as { name: string }[];
  return rows.map(({ name }) => name);
}

async function searchDetails(
  emcee: Emcee,
  battles: string[],
  { onProgress, signal }: GenerateEmceeOptions
): Promise<GeneratedDetails> {
  let failure: string | undefined;
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alias: emcee.alias, otherAliases: emcee.otherAliases, battles }),
      signal,
    });
    if (response.status === 409) {
      throw new SearchUnavailableError(SERVICE_BUSY);
    }
    if (!response.body || !response.headers.get('Content-Type')?.includes('ndjson')) {
      throw new SearchUnavailableError(NO_SERVICE);
    }
    for await (const line of readNdjson<SearchLine>(response.body)) {
      if (line.step === 'done') {
        return line.details;
      }
      if (line.step === 'error') {
        failure = line.message || 'Something went wrong.';
        break;
      }
      onProgress?.({ step: line.step, target: line.target });
    }
  } catch (error) {
    if (error instanceof SearchUnavailableError || signal?.aborted) {
      throw error;
    }
    // The connection dropped or the answer was not ours: the dev server is gone.
    throw new SearchUnavailableError(NO_SERVICE);
  }
  throw failure === undefined ? new SearchUnavailableError(NO_SERVICE) : new Error(failure);
}

/**
 * Resolves with the fields that were filled in, which can be none. Rejects with a
 * `SearchUnavailableError` when it should be tried again later; nothing is saved
 * unless it resolves.
 */
export async function generateEmceeDetails(
  id: string,
  options: GenerateEmceeOptions = {}
): Promise<GeneratedField[]> {
  const emcee = await fetchEmcee(id);
  if (!emcee) {
    throw new Error(GONE);
  }
  const found = await searchDetails(emcee, await fetchBattleNames(id), options);

  // Read again: an admin may have filled something in during the search.
  const current = await fetchEmcee(id);
  if (!current) {
    throw new Error(GONE);
  }
  options.signal?.throwIfAborted();
  const input = acceptDetails(found, current);
  const filled = GENERATED_FIELDS.filter((field) => input[field] !== undefined);
  if (filled.length > 0) {
    options.onProgress?.({ step: 'saving' });
    await applySavedRecord(emceeKeys.all, await saveEmcee({ id, input }), emceeListFields);
  }
  return filled;
}
