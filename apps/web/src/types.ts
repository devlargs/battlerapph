/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Emcee {
  id: string;
  slug?: string;
  name: string;
  location: string;
  bio: string;
  avatar: string;
  gender: 'Male' | 'Female';
  stats: {
    views: number;
    battles: number;
    averageViews: number;
    wins: number;
    losses: number;
    age: number;
  };
  debutYear: number;
  strengths: string[];
  weaknesses: string[];
  primaryStyle: string;
  socials?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
}

export interface EmceeTopLine {
  id: string;
  emceeId: string;
  battleId: string;
  battleTitle: string;
  line: string;
  context: string;
  likes: number;
  annotationsCount: number;
}

export interface VerseSegment {
  id: string;
  timestamp: number; // in seconds
  speakerId: string;
  text: string;
  syllables?: RhymeSchemePart[]; // For color coding multi-syllabic rhymes
  callback?: {
    battleId: string;
    targetTimestamp: number;
    referenceName: string;
  };
}

export interface RhymeSchemePart {
  text: string;
  colorId: number; // 1 to 5 to map to a list of Tailwind color badges
}

export interface TranscriptRound {
  number: number;
  segments: VerseSegment[];
}

export interface VerseGroup {
  id: string;
  name: string;
  description: string;
  schemesUsed: string[];
  startSegmentId: string;
  endSegmentId: string;
}

export interface Battle {
  id: string;
  title: string;
  videoId: string; // YouTube ID
  emcee1Id: string;
  emcee2Id: string;
  league: string;
  eventId: string;
  eventName: string;
  date: string;
  views: number;
  thumbnail: string;
  format: '1v1' | '2v2' | 'Royal Rumble';
  rounds: TranscriptRound[];
  verseGroups: VerseGroup[];
}

export interface Annotation {
  id: string;
  segmentId: string;
  author: string;
  text: string;
  createdAt: string;
  likes: number;
}

export interface SubmittedCorrection {
  id: string;
  battleId: string;
  segmentId: string;
  originalText: string;
  correctedText: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittor: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
  image: string;
  wordpressLink?: string;
}

export interface Event {
  id: string;
  name: string;
  league: string;
  date: string;
  venue: string;
  poster: string;
  hasBracket: boolean;
  bracket?: TournamentBracket;
  battleIds: string[];
}

export interface TournamentMatch {
  id: string;
  roundName: string; // "Quarterfinals", "Semifinals", "Finals"
  player1: string;
  player2: string;
  score1?: number;
  score2?: number;
  winner?: string;
  nextMatchId?: string;
}

export interface TournamentBracket {
  title: string;
  matches: TournamentMatch[];
}

export interface KofiDonor {
  id: string;
  name: string;
  amount: number;
  message?: string;
  date: string;
}

export interface TopContributor {
  id: string;
  name: string;
  correctionsApproved: number;
  helpfulFeedback: number;
  rank: number;
}
