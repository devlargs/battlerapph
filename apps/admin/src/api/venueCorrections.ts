import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { unwrap } from './client';
import { fetchEvent } from './events';
import type { Feedback } from './feedbacks';

export interface VenueCorrection {
  event: { id: string; name: string };
  /** The venue listed now; null when none is. */
  from: string | null;
  to: { id: string; name: string };
}

type VenueFeedback = Pick<Feedback, 'page' | 'pageId' | 'field' | 'content'>;

/** The name in "Venue: Tiu Theater" of an event or battle correction; null for any other feedback. */
export function suggestedVenueName({ page, field, content }: VenueFeedback): string | null {
  if (field !== 'facts' || (page !== 'event' && page !== 'battle')) {
    return null;
  }
  return content.match(/^\s*Venue:\s*(\S.*?)\s*$/)?.[1] ?? null;
}

async function fetchBattleEventId(battleId: string): Promise<string | null> {
  const row = unwrap(
    await supabase.from('battles').select('event_id').eq('id', battleId).maybeSingle()
  );
  return row?.event_id ?? null;
}

/**
 * The change a venue correction asks for. Null when it cannot be applied: it names
 * no venue of the archive or a shared name, the event has that venue, or is gone.
 */
export async function fetchVenueCorrection(
  feedback: VenueFeedback
): Promise<VenueCorrection | null> {
  const name = suggestedVenueName(feedback);
  if (!name) {
    return null;
  }
  const venues = unwrap(
    await supabase.from('locations').select('id, name').eq('name', name).limit(2)
  );
  if (venues.length !== 1) {
    return null;
  }
  const eventId =
    feedback.page === 'battle' ? await fetchBattleEventId(feedback.pageId) : feedback.pageId;
  const event = eventId ? await fetchEvent(eventId) : null;
  if (!event || event.location?.id === venues[0].id) {
    return null;
  }
  return {
    event: { id: event.id, name: event.name },
    from: event.location?.name ?? null,
    to: { id: venues[0].id, name: venues[0].name },
  };
}

export function useVenueCorrectionQuery(feedback: Feedback, { enabled }: { enabled: boolean }) {
  return useQuery({
    queryKey: ['venueCorrections', feedback.id, feedback.content] as const,
    queryFn: () => fetchVenueCorrection(feedback),
    enabled: enabled && suggestedVenueName(feedback) !== null,
    gcTime: 0,
  });
}
