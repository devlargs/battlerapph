import { formatShortDate } from '@battlerapph/utils';
import { useMutation } from '@tanstack/react-query';
import { battleKeys, updateBattleFlags } from '@/api/battles';
import { emceeKeys, fetchEmcee, saveEmcee, type EmceeInput } from '@/api/emcees';
import { eventKeys, saveEvent } from '@/api/events';
import {
  reviewLineCorrections,
  showFeedbackStatus,
  updateFeedbackStatus,
  type Feedback,
  type LineCorrectionDecision,
} from '@/api/feedbacks';
import { leagueKeys, saveLeague, type LeagueInput } from '@/api/leagues';
import { locationKeys, saveLocation, type LocationInput } from '@/api/locations';
import { applySuggestedPicture } from '@/api/suggestedPictures';
import type { VenueCorrection } from '@/api/venueCorrections';
import { correctedEventDate } from '@/utils/eventDate';
import { getErrorMessage } from '@/utils/handleApiError';
import { parseLineCorrection } from '@/utils/lineCorrection';
import { queryClient } from '@/utils/queryClient';

/** Feedback fields are stored camelCase (`shortDescription`); legacy rows may be SHORT_DESCRIPTION. */
export const feedbackFieldToKey = (field: string) =>
  field.includes('_') || field === field.toUpperCase()
    ? field.toLowerCase().replace(/_([a-z])/g, (_: string, c: string) => c.toUpperCase())
    : field;

export const feedbackFieldToLabel = (field: string) => {
  const words = feedbackFieldToKey(field)
    .replace(/([A-Z])/g, ' $1')
    .trim()
    .split(' ');
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
};

/**
 * The column a suggestion replaces. Emcee hometowns arrive as JSON
 * (`[{ city, province }]`); the region is derived from the province on save.
 */
export const toFieldInput = (fieldKey: string, content: string) => {
  if (fieldKey === 'hometown') {
    const parsed = JSON.parse(content);
    return { hometown: Array.isArray(parsed) ? parsed : [parsed] };
  }
  return { [fieldKey]: content };
};

export type FeedbackKind =
  | 'line'
  | 'avatar'
  | 'note'
  | 'eventDate'
  | 'eventVenue'
  | 'battleVerse'
  | 'emceeField'
  | 'leagueField'
  | 'locationField'
  | 'unknown';

/** `venue` is the change a venue correction asks for, when it can be applied (`fetchVenueCorrection`). */
export type ReviewedFeedback = Feedback & { venue?: VenueCorrection | null };

/** What approving does: `note` kinds are only marked approved, the rest change a record. */
export function feedbackKind({
  page,
  field,
  content,
  venue,
}: Pick<ReviewedFeedback, 'page' | 'field' | 'content' | 'venue'>): FeedbackKind {
  if (venue) {
    return 'eventVenue';
  }
  switch (page) {
    case 'verse':
      return 'line';
    case 'event':
      return correctedEventDate(content) ? 'eventDate' : 'note';
    case 'tournament':
      return 'note';
    case 'battle':
      return field === 'matchup' || field === 'facts' ? 'note' : 'battleVerse';
    case 'emcee':
      if (field === 'facts') {
        return 'note';
      }
      return field === 'image' ? 'avatar' : 'emceeField';
    case 'league':
      return field === 'facts' ? 'note' : 'leagueField';
    case 'location':
      return field === 'facts' ? 'note' : 'locationField';
    default:
      return 'unknown';
  }
}

const SUBJECT: Record<string, string> = {
  battle: 'battle',
  event: 'event',
  tournament: 'tournament',
  location: 'venue',
  emcee: 'emcee',
  league: 'league',
};

const venueChange = ({ page, venue }: ReviewedFeedback) =>
  venue
    ? `The venue of ${venue.event.name} changes from ${venue.from ?? 'not recorded'} to ${venue.to.name} on the site${
        page === 'battle' ? ', for every battle of that event' : ''
      }.`
    : '';

/** The confirmation sentence: what accepting this item changes. */
export function acceptSummary(feedback: ReviewedFeedback): string {
  const subject = SUBJECT[feedback.page] ?? 'record';
  const field = feedback.field ? feedbackFieldToLabel(feedback.field) : 'field';
  switch (feedbackKind(feedback)) {
    case 'line':
      return feedback.items.length > 1
        ? `These ${feedback.items.length} lines will read the suggested text on the site, their rhyme tags are removed and the corrections are marked approved.`
        : 'The line will read the suggested text on the site, its rhyme tags are removed and the feedback is marked approved.';
    case 'avatar':
      return "The suggested picture replaces the emcee's picture on the site and the feedback is marked approved.";
    case 'note':
      return `The feedback is marked approved. Nothing on the ${subject} changes; fix it by hand if needed.`;
    case 'eventDate':
      return `The event's date becomes ${formatShortDate(correctedEventDate(feedback.content))} and the feedback is marked approved.`;
    case 'eventVenue':
      return `${venueChange(feedback)} The feedback is marked approved.`;
    case 'battleVerse':
      return "The suggested text replaces the battle's verse and the feedback is marked approved.";
    case 'emceeField':
    case 'leagueField':
    case 'locationField':
      return `The suggested text replaces the ${subject}'s ${field} and the feedback is marked approved.`;
    default:
      return 'The feedback is marked approved.';
  }
}

const requireField = (feedback: Feedback) => {
  if (!feedback.pageId || !feedback.content || !feedback.field) {
    throw new Error('This feedback is missing data. Open View to check it.');
  }
  return feedbackFieldToKey(feedback.field);
};

/** Approves every correction of a line row, with the text the admin read. Throws on a row that is not one. */
export const lineApprovals = (feedback: Feedback): LineCorrectionDecision[] =>
  feedback.items.map(({ id, content }) => {
    const correction = parseLineCorrection(content);
    if (!correction) {
      throw new Error('This is not a line correction. Open View to read it.');
    }
    return { id, decision: 'approve' as const, suggested: correction.suggested };
  });

const markApproved = (feedback: Feedback) =>
  updateFeedbackStatus({ id: feedback.id, status: 'approved' });

/** Approves one feedback item the way its review does. Throws, changing nothing, when refused. */
export async function acceptFeedback(feedback: ReviewedFeedback): Promise<void> {
  switch (feedbackKind(feedback)) {
    case 'line':
      // One transaction: applies every line of the row and marks its items approved.
      await reviewLineCorrections({
        battleId: feedback.pageId,
        decisions: lineApprovals(feedback),
      });
      return;
    case 'note':
      await markApproved(feedback);
      return;
    case 'eventDate':
      await saveEvent({
        id: feedback.pageId,
        input: { date: correctedEventDate(feedback.content) },
      });
      await markApproved(feedback);
      return;
    case 'eventVenue':
      await saveEvent({
        id: feedback.venue!.event.id,
        input: { locationId: feedback.venue!.to.id },
      });
      await markApproved(feedback);
      return;
    case 'avatar': {
      const emcee = await fetchEmcee(feedback.pageId);
      if (!emcee) {
        throw new Error('This emcee no longer exists.');
      }
      try {
        await applySuggestedPicture({ emcee, content: feedback.content });
      } catch (error) {
        throw new Error(
          `${getErrorMessage(error, 'Could not apply the avatar').replace(/\.$/, '')}. Open View to upload a saved copy.`
        );
      }
      await markApproved(feedback);
      return;
    }
    case 'battleVerse':
      if (!feedback.pageId || !feedback.content) {
        throw new Error('This feedback is missing data. Open View to check it.');
      }
      await updateBattleFlags(feedback.pageId, { verse: feedback.content });
      await markApproved(feedback);
      return;
    case 'emceeField':
      await saveEmcee({
        id: feedback.pageId,
        input: toFieldInput(requireField(feedback), feedback.content) as Partial<EmceeInput>,
      });
      await markApproved(feedback);
      return;
    case 'leagueField':
      await saveLeague({
        id: feedback.pageId,
        input: toFieldInput(requireField(feedback), feedback.content) as Partial<LeagueInput>,
      });
      await markApproved(feedback);
      return;
    case 'locationField':
      await saveLocation({
        id: feedback.pageId,
        input: toFieldInput(requireField(feedback), feedback.content) as Partial<LocationInput>,
      });
      await markApproved(feedback);
      return;
    default:
      throw new Error('This kind of feedback cannot be accepted from the list. Open View.');
  }
}

/** The records an approval of each kind changes, refreshed after it. */
export const RECORD_KEYS: Partial<Record<FeedbackKind, readonly unknown[]>> = {
  line: battleKeys.all,
  eventDate: eventKeys.all,
  eventVenue: eventKeys.all,
  battleVerse: battleKeys.all,
  avatar: emceeKeys.all,
  emceeField: emceeKeys.all,
  leagueField: leagueKeys.all,
  locationField: locationKeys.all,
};

export function useAcceptFeedback() {
  return useMutation({
    mutationFn: acceptFeedback,
    onSuccess: (_result, feedback) => {
      const recordKey = RECORD_KEYS[feedbackKind(feedback)];
      return Promise.all([
        showFeedbackStatus(feedback.id, 'approved'),
        recordKey ? queryClient.invalidateQueries({ queryKey: recordKey }) : null,
      ]);
    },
  });
}
