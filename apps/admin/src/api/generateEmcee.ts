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
import { supabase } from '@/lib/supabase';
import { unwrap } from './client';
import { emceeKeys, emceeListFields, fetchEmcee, saveEmcee, type Emcee } from './emcees';
import { applySavedRecord } from './listCache';

const ENDPOINT = '/__dev/generate-emcee';
const NO_SERVICE =
  'The local search service does not answer. Check that `npm run admin` is running.';
const GONE = 'This emcee no longer exists.';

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

async function searchDetails(emcee: Emcee, battles: string[]): Promise<GeneratedDetails> {
  let response: Response;
  let body: { details?: GeneratedDetails; message?: string } | null;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alias: emcee.alias, otherAliases: emcee.otherAliases, battles }),
    });
    body = await response.json();
  } catch {
    throw new Error(NO_SERVICE);
  }
  if (!response.ok || !body?.details) {
    throw new Error(body?.message || NO_SERVICE);
  }
  return body.details;
}

/** Resolves with the fields that were filled in, which can be none. */
export async function generateEmceeDetails(id: string): Promise<GeneratedField[]> {
  const emcee = await fetchEmcee(id);
  if (!emcee) {
    throw new Error(GONE);
  }
  const found = await searchDetails(emcee, await fetchBattleNames(id));

  // Read again: an admin may have filled something in during the search.
  const current = await fetchEmcee(id);
  if (!current) {
    throw new Error(GONE);
  }
  const input = acceptDetails(found, current);
  const filled = GENERATED_FIELDS.filter((field) => input[field] !== undefined);
  if (filled.length > 0) {
    await applySavedRecord(emceeKeys.all, await saveEmcee({ id, input }), emceeListFields);
  }
  return filled;
}
