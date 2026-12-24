import { battleTypeLabel } from '@battlerapph/utils';
import type { Tournament } from '@/api/tournaments';

type TournamentFactsInput = Pick<
  Tournament,
  'name' | 'league' | 'type' | 'size' | 'yearCommenced' | 'isComplete' | 'image' | 'imageSource'
>;

export function tournamentFactsSummary(tournament: TournamentFactsInput): string {
  const rows: Array<[string, string]> = [
    ['Tournament name', tournament.name],
    ['League', tournament.league?.name ?? 'Not recorded'],
    ['Format', battleTypeLabel(tournament.type)],
    ['Bracket size', `${tournament.size} entrants`],
    ['Commenced', tournament.yearCommenced ? String(tournament.yearCommenced) : 'Not recorded'],
    ['Status', tournament.isComplete ? 'Complete' : 'Ongoing'],
    ['Picture', tournament.image || tournament.imageSource ? 'Yes' : 'No picture'],
  ];
  return rows.map(([label, value]) => `${label}: ${value}`).join('\n');
}
