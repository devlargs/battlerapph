import type { ReferenceLeaderboards } from '@battlerapph/data';

export const LEADERBOARDS: {
  key: keyof ReferenceLeaderboards;
  title: string;
  description: string;
  empty: string;
}[] = [
  { key: 'referencedEmcees', title: 'Emcees', description: 'References pointing to an emcee.', empty: 'No emcee references yet.' },
  { key: 'referencedEvents', title: 'Events', description: 'References pointing to an event.', empty: 'No event references yet.' },
  { key: 'referencedLeagues', title: 'Leagues', description: 'References pointing to a league.', empty: 'No league references yet.' },
  { key: 'referencedLines', title: 'Lines', description: 'Line-to-line references across battles.', empty: 'No line references yet.' },
  { key: 'referencedVerseGroups', title: 'Verse groups', description: 'Lines or highlights citing a verse group.', empty: 'No verse group references yet.' },
  { key: 'parodiedLines', title: 'Parodied lines', description: 'Lines called out as parodies of another bar.', empty: 'No parodied lines yet.' },
  { key: 'parodiedVerseGroups', title: 'Parodied verse groups', description: 'Verse groups referenced as parodies.', empty: 'No parodied verse groups yet.' },
];
