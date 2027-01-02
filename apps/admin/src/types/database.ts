/**
 * Hand-written mirror of the Supabase tables the admin console reads and writes.
 * The source of truth is `supabase/supabase/migrations/*.sql`; keep this in step
 * with it. Rows are snake_case exactly as PostgREST returns them.
 */

import type { BattleType as SharedBattleType } from '@battlerapph/utils';

export type UserRole = 'user' | 'admin' | 'superadmin';
export type SignedInVia = 'DEFAULT' | 'GOOGLE' | 'REDDIT' | 'FACEBOOK';
export type BattleType = SharedBattleType;
export type VerseStatus = 'EMPTY' | 'IN_PROGRESS' | 'PUBLISHED';
export type FeedbackPage =
  'emcee' | 'battle' | 'verse' | 'league' | 'location' | 'event' | 'tournament';
export type FeedbackStatus = 'pending' | 'rejected' | 'approved' | 'withdrawn';
export type FeedbackField =
  | 'alias'
  | 'firstName'
  | 'lastName'
  | 'shortDescription'
  | 'location'
  | 'longDescription'
  | 'hometown'
  | 'facebook'
  | 'instagram'
  | 'twitter'
  | 'youtube'
  | 'spotify'
  | 'about'
  | 'phone'
  | 'address'
  | 'email'
  | 'matchup'
  | 'facts'
  | 'image';
export type SiteSettingsType =
  'PRIVACY_POLICY' | 'TERMS_AND_CONDITIONS' | 'COPYRIGHT_DISCLAIMER' | 'ABOUT';
export type VerseReferenceScope = 'line' | 'verse-group' | 'highlight';
export type VerseReferenceKind =
  | 'line-reference'
  | 'line-parody'
  | 'line-verse-group'
  | 'verse-group-parody'
  | 'highlight-emcee'
  | 'highlight-league'
  | 'highlight-battle'
  | 'highlight-event'
  | 'highlight-verse-group'
  | 'external';

interface Audited {
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

interface WithImage {
  image: string | null;
  image_blur_hash: string | null;
}

export interface ProfileRow {
  id: string;
  legacy_id: string | null;
  email: string;
  username: string;
  first_name: string | null;
  last_name: string | null;
  image: string | null;
  image_blur_hash: string | null;
  role: UserRole;
  signed_in_via: SignedInVia;
  ip_address: string | null;
  blocked_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface FounderRow extends Audited, WithImage {
  id: string;
  alias: string;
  slug: string | null;
  first_name: string | null;
  last_name: string | null;
  image_source: string | null;
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  website: string | null;
  emcee_id: string | null;
}

export interface LeagueRow extends Audited, WithImage {
  id: string;
  name: string;
  slug: string | null;
  about: string | null;
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  website: string | null;
  image_source: string | null;
  is_complete: boolean;
}

export interface LeagueFounderRow {
  league_id: string;
  founder_id: string;
  position: number;
}

export interface LocationRow extends Audited, WithImage {
  id: string;
  name: string;
  slug: string | null;
  address: string;
  email: string | null;
  phone: string | null;
  google_embed_url: string | null;
  google_maps_url: string | null;
  province: string | null;
  region: string | null;
  image_source: string | null;
  card_image: string | null;
  is_complete: boolean;
}

/** How many of an event's battles have a video (the computed column event_video_status). */
export type EventVideoStatus = 'NO_BATTLES' | 'NONE' | 'SOME' | 'ALL';

export interface EventRow extends Audited, WithImage {
  id: string;
  name: string;
  slug: string | null;
  location_id: string | null;
  league_id: string | null;
  date: string | null;
  image_source: string | null;
  card_image: string | null;
  is_complete: boolean;
  note: string | null;
  /** A canonical https://www.youtube.com/playlist?list=… link (events_youtube_playlist_url_check). */
  youtube_playlist_url: string | null;
}

export interface ReppinRow extends Audited, WithImage {
  id: string;
  name: string;
  slug: string | null;
  image_source: string | null;
}

export interface TechniqueRow extends Audited {
  id: string;
  name: string;
  slug: string | null;
}

export interface MultiSoundRow extends Audited {
  id: string;
  phrase: string;
  phrase_key: string;
  syllables: string[];
  sounds: string[];
  note: string | null;
}

export interface JudgeRow extends Audited {
  id: string;
  name: string;
  slug: string | null;
}

export interface Hometown {
  city: string | null;
  province: string;
  region: string;
}

export interface EmceeRow extends Audited, WithImage {
  id: string;
  alias: string;
  slug: string | null;
  first_name: string | null;
  last_name: string | null;
  short_description: string | null;
  long_description: string | null;
  other_aliases: string[];
  accolades: string[];
  hometown: Hometown[];
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  youtube: string | null;
  spotify: string | null;
  image_source: string | null;
  card_image: string | null;
  face_image: string | null;
  is_complete: boolean;
}

/** One line of `battles.verses`. JSON keeps the API's camelCase names. */
export interface VerseLineJson {
  id: number;
  uid: string;
  timestamp: number;
  roundNumber: number | null;
  speaker: string;
  text: string;
  /** Kept off the site; absent on a shown line. */
  hidden?: true;
}

export interface RhymeSyllableJson {
  word: string;
  color: string;
  start: number;
  end: number;
  /** The vowel it is said with; missing on older tags. */
  sound?: string;
}

/** One entry of `battles.rhyme_tags`. */
export interface LineRhymeTagJson {
  id: string;
  lineId: number;
  syllables: RhymeSyllableJson[];
}

/** One entry of `battles.judging`. */
export interface JudgingJson {
  judgeId: string;
  content: string;
  votedFor: string[];
}

export interface BattleRow extends Audited, WithImage {
  id: string;
  name: string;
  slug: string | null;
  type: BattleType;
  promo: boolean;
  event_id: string | null;
  youtube_video_urls: string[];
  youtube_id: string | null;
  youtube_views: number;
  youtube_likes: number;
  youtube_stats_updated_at: string | null;
  hashtags: string[];
  verse: string | null;
  verse_clean: string | null;
  verses: VerseLineJson[] | null;
  rhyme_tags: LineRhymeTagJson[] | null;
  judging: JudgingJson[];
  status: VerseStatus;
  is_complete: boolean;
  verse_is_complete: boolean;
  /** Counts verse saves; save_battle_verses rejects a save based on an older one. */
  verses_revision: number;
  /** The main battle (part 1) this video continues; null for a normal or main battle. */
  part_of: string | null;
  /** 2, 3, … when part_of is set. */
  part_number: number | null;
  /** The event's main event; at most one battle per event, never a later part. */
  is_main_event: boolean;
}

export interface BattleEmceeRow {
  battle_id: string;
  emcee_id: string;
  position: number;
  is_winner: boolean;
}

export interface TournamentRow extends Audited {
  id: string;
  name: string;
  slug: string | null;
  league_id: string;
  type: BattleType;
  size: number;
  image: string | null;
  image_source: string | null;
  is_complete: boolean;
  year_commenced: number | null;
}

export interface TournamentMatchRow {
  tournament_id: string;
  round: number;
  position: number;
  battle_id: string | null;
  winner_side: 1 | 2 | null;
  updated_at: string;
}

export interface TournamentEntrantRow {
  tournament_id: string;
  emcee_id: string;
  position: number;
  side: 1 | 2;
  slot: number;
}

export interface VerseGroupRow extends Audited {
  id: string;
  battle_id: string;
  round_number: number;
  speaker: string;
  start_line_id: number;
  end_line_id: number;
  start_line_uid: string | null;
  end_line_uid: string | null;
  label: string | null;
  explanation: string | null;
  techniques: string[];
}

export interface VerseReferenceRow extends Audited {
  id: string;
  source_battle_id: string;
  scope: VerseReferenceScope;
  kind: VerseReferenceKind;
  line_id: number | null;
  line_uid: string | null;
  verse_group_id: string | null;
  start_index: number | null;
  end_index: number | null;
  target_line_id: number | null;
  target_line_uid: string | null;
  target_verse_group_id: string | null;
  target_emcee_id: string | null;
  target_league_id: string | null;
  target_battle_id: string | null;
  target_event_id: string | null;
  external_label: string | null;
  external_url: string | null;
}

export interface FeaturedBattleRow extends Audited {
  id: string;
  month_year: string;
  battle_id: string;
}

/** The `youtube_uploads_pending` view: uploads no battle uses yet. */
export interface YoutubeUploadPendingRow {
  id: string;
  youtube_id: string;
  channel_name: string;
  title: string;
  published_at: string;
  thumbnail_url: string | null;
  first_seen_at: string;
  dismissed: boolean;
}

export interface ContactRow extends Audited {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  concern: string;
  archived: boolean;
  ip_address: string | null;
}

export interface FeedbackRow extends Audited {
  id: string;
  page: FeedbackPage;
  page_id: string;
  content: string;
  field: FeedbackField | null;
  ip_address: string;
  status: FeedbackStatus;
}

/** View `feedback_inbox`: line corrections of one battle, author and status are one row. */
export interface FeedbackInboxRow extends Omit<FeedbackRow, 'updated_by'> {
  items: { id: string; content: string }[];
  author_first_name: string | null;
  author_last_name: string | null;
  slug: string | null;
}

export interface SiteSettingRow extends Audited {
  id: string;
  type: SiteSettingsType;
  content: string;
}
