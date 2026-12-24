import { formatShortDate } from '@battlerapph/utils';
import type { Event } from '@/api/events';

type EventFactsInput = Pick<
  Event,
  'name' | 'date' | 'league' | 'location' | 'image' | 'imageSource'
>;

export function eventFactsSummary(event: EventFactsInput): string {
  const date = event.date ? formatShortDate(event.date) : '';
  const rows: Array<[string, string]> = [
    ['Event name', event.name],
    ['League', event.league?.name ?? 'Not recorded'],
    ['Date', date && date !== '-' ? date : 'Not recorded'],
    ['Venue', event.location?.name ?? 'Not recorded'],
    ['Poster', event.image || event.imageSource ? 'Yes' : 'No poster'],
  ];
  return rows.map(([label, value]) => `${label}: ${value}`).join('\n');
}
