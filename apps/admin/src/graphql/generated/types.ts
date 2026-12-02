import { useMutation, UseMutationOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { fetchGraphQL } from '@/utils/graphqlRequestClient';

export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = {
  [_ in K]?: never;
};
export type Incremental<T> =
  | T
  | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  DateTime: { input: any; output: any };
};

export type AuthResponse = {
  __typename?: 'AuthResponse';
  token: Scalars['String']['output'];
};

export type Battle = {
  __typename?: 'Battle';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  emcees: Array<Emcee>;
  event: Event;
  hashtags?: Maybe<Array<Scalars['String']['output']>>;
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  isComplete: Scalars['Boolean']['output'];
  judging?: Maybe<Array<JudgingEntry>>;
  matchedParagraph?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  promo: Scalars['Boolean']['output'];
  references?: Maybe<Array<VerseReference>>;
  relevanceScore?: Maybe<Scalars['Float']['output']>;
  rhymeTags?: Maybe<Array<LineRhymeTag>>;
  slug?: Maybe<Scalars['String']['output']>;
  status: VerseStatus;
  type: BattleType;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
  verse?: Maybe<Scalars['String']['output']>;
  verseClean?: Maybe<Scalars['String']['output']>;
  verseGroups?: Maybe<Array<VerseGroup>>;
  verseIsComplete: Scalars['Boolean']['output'];
  verses?: Maybe<Array<VerseLine>>;
  winners?: Maybe<Array<Emcee>>;
  youtubeId?: Maybe<Scalars['String']['output']>;
  youtubeLikes?: Maybe<Scalars['Int']['output']>;
  youtubeVideoUrls: Array<Scalars['String']['output']>;
  youtubeViews?: Maybe<Scalars['Int']['output']>;
};

export type BattleConnection = {
  __typename?: 'BattleConnection';
  edges: Array<BattleEdge>;
  pageInfo: PageInfo;
};

export type BattleEdge = {
  __typename?: 'BattleEdge';
  node: Battle;
};

export type BattleFilterInput = {
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  league?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<StringFilterInput>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<VerseStatus>;
  verseIsComplete?: InputMaybe<Scalars['Boolean']['input']>;
  verseSearch?: InputMaybe<Scalars['String']['input']>;
};

export type BattleStats = {
  __typename?: 'BattleStats';
  losses: Scalars['Int']['output'];
  total: Scalars['Int']['output'];
  winRate: Scalars['Float']['output'];
  wins: Scalars['Int']['output'];
};

/** The type of battle */
export enum BattleType {
  FiveVsFive = 'FIVE_VS_FIVE',
  OneVsOne = 'ONE_VS_ONE',
  RoyalRumble = 'ROYAL_RUMBLE',
  ThreeVsThree = 'THREE_VS_THREE',
  TwoVsTwo = 'TWO_VS_TWO',
}

export type City = {
  __typename?: 'City';
  name: Scalars['String']['output'];
  province: Scalars['String']['output'];
  region: Scalars['String']['output'];
};

export type CollectionStats = {
  __typename?: 'CollectionStats';
  collectionCount: Scalars['Int']['output'];
  imagesCount: ImageCount;
};

export type Contact = {
  __typename?: 'Contact';
  _id: Scalars['String']['output'];
  archived: Scalars['Boolean']['output'];
  concern: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy?: Maybe<User>;
  emailAddress: Scalars['String']['output'];
  firstName: Scalars['String']['output'];
  ipAddress?: Maybe<Scalars['String']['output']>;
  lastName: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type ContactConnection = {
  __typename?: 'ContactConnection';
  edges: Array<ContactEdge>;
  pageInfo: PageInfo;
};

export type ContactEdge = {
  __typename?: 'ContactEdge';
  node: Contact;
};

export type ContactFilterInput = {
  archived?: InputMaybe<Scalars['Boolean']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};

export type ContactSuccessResponse = {
  __typename?: 'ContactSuccessResponse';
  success: Scalars['Boolean']['output'];
};

export type CreateBattleInput = {
  createdBy?: InputMaybe<Scalars['String']['input']>;
  emcees: Array<Scalars['String']['input']>;
  event: Scalars['String']['input'];
  hashtags?: InputMaybe<Array<Scalars['String']['input']>>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  name: Scalars['String']['input'];
  promo?: InputMaybe<Scalars['Boolean']['input']>;
  type: BattleType;
  verseIsComplete?: InputMaybe<Scalars['Boolean']['input']>;
  winners?: InputMaybe<Array<Scalars['String']['input']>>;
  youtubeVideoUrls: Array<Scalars['String']['input']>;
};

export type CreateContactInput = {
  captchaToken: Scalars['String']['input'];
  concern: Scalars['String']['input'];
  createdBy?: InputMaybe<Scalars['String']['input']>;
  emailAddress: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
};

export type CreateCreatorInput = {
  createdBy?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  firstName: Scalars['String']['input'];
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  lastName: Scalars['String']['input'];
  title: Array<Scalars['String']['input']>;
};

export type CreateEmceeInput = {
  accolades?: Array<Scalars['String']['input']>;
  alias: Scalars['String']['input'];
  createdBy?: InputMaybe<Scalars['String']['input']>;
  facebook?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  hometown?: InputMaybe<Array<HometownInput>>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  longDescription?: InputMaybe<Scalars['String']['input']>;
  otherAliases?: Array<Scalars['String']['input']>;
  reppin?: InputMaybe<Array<Scalars['String']['input']>>;
  shortDescription?: InputMaybe<Scalars['String']['input']>;
  spotify?: InputMaybe<Scalars['String']['input']>;
  techniques?: InputMaybe<Array<Scalars['String']['input']>>;
  twitter?: InputMaybe<Scalars['String']['input']>;
  youtube?: InputMaybe<Scalars['String']['input']>;
};

export type CreateEventInput = {
  createdBy?: InputMaybe<Scalars['String']['input']>;
  date: Scalars['DateTime']['input'];
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  league: Scalars['String']['input'];
  location: Scalars['String']['input'];
  name: Scalars['String']['input'];
};

export type CreateFeedbackInput = {
  captchaToken: Scalars['String']['input'];
  content: Scalars['String']['input'];
  createdBy?: InputMaybe<Scalars['String']['input']>;
  field?: InputMaybe<FeedbackField>;
  page: FeedbackPage;
  pageId: Scalars['String']['input'];
};

export type CreateFounderInput = {
  alias: Scalars['String']['input'];
  createdBy?: InputMaybe<Scalars['String']['input']>;
  facebook?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  twitter?: InputMaybe<Scalars['String']['input']>;
  website?: InputMaybe<Scalars['String']['input']>;
};

export type CreateJudgeInput = {
  name: Scalars['String']['input'];
};

export type CreateLeagueInput = {
  about?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  facebook?: InputMaybe<Scalars['String']['input']>;
  founder?: InputMaybe<Array<Scalars['String']['input']>>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  name: Scalars['String']['input'];
  twitter?: InputMaybe<Scalars['String']['input']>;
  website?: InputMaybe<Scalars['String']['input']>;
};

export type CreateLocationInput = {
  address: Scalars['String']['input'];
  createdBy?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  googleEmbedUrl: Scalars['String']['input'];
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource: Scalars['String']['input'];
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  name: Scalars['String']['input'];
  phone?: InputMaybe<Scalars['String']['input']>;
  province: Scalars['String']['input'];
};

export type CreateReppinInput = {
  createdBy?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};

export type CreateTechniqueInput = {
  createdBy?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};

export type CreateUserInput = {
  confirmPassword: Scalars['String']['input'];
  createdBy?: InputMaybe<Scalars['String']['input']>;
  emailAddress: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  lastName: Scalars['String']['input'];
  password: Scalars['String']['input'];
  role?: Scalars['String']['input'];
  username?: InputMaybe<Scalars['String']['input']>;
};

export type Creator = {
  __typename?: 'Creator';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  description?: Maybe<Scalars['String']['output']>;
  firstName: Scalars['String']['output'];
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  lastName: Scalars['String']['output'];
  title: Array<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
};

export type CreatorConnection = {
  __typename?: 'CreatorConnection';
  edges: Array<CreatorEdge>;
  pageInfo: PageInfo;
};

export type CreatorEdge = {
  __typename?: 'CreatorEdge';
  node: Creator;
};

export type DevStats = {
  __typename?: 'DevStats';
  battles: CollectionStats;
  emcees: CollectionStats;
  events: CollectionStats;
  leagues: CollectionStats;
  locations: CollectionStats;
  users: CollectionStats;
};

export type Emcee = {
  __typename?: 'Emcee';
  _id: Scalars['String']['output'];
  accolades: Array<Scalars['String']['output']>;
  /** Emcee Alias - e.g. Loonie */
  alias: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  facebook?: Maybe<Scalars['String']['output']>;
  firstName?: Maybe<Scalars['String']['output']>;
  hometown?: Maybe<Array<Hometown>>;
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  imageSource?: Maybe<Scalars['String']['output']>;
  instagram?: Maybe<Scalars['String']['output']>;
  isComplete: Scalars['Boolean']['output'];
  lastName?: Maybe<Scalars['String']['output']>;
  longDescription?: Maybe<Scalars['String']['output']>;
  losses: Scalars['Int']['output'];
  otherAliases?: Maybe<Array<Scalars['String']['output']>>;
  reppin?: Maybe<Array<Reppin>>;
  shortDescription?: Maybe<Scalars['String']['output']>;
  slug?: Maybe<Scalars['String']['output']>;
  spotify?: Maybe<Scalars['String']['output']>;
  techniques?: Maybe<Array<Technique>>;
  twitter?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
  winRate: Scalars['Int']['output'];
  wins: Scalars['Int']['output'];
  youtube?: Maybe<Scalars['String']['output']>;
};

export type EmceeConnection = {
  __typename?: 'EmceeConnection';
  edges: Array<EmceeEdge>;
  pageInfo: PageInfo;
};

export type EmceeDetails = {
  __typename?: 'EmceeDetails';
  hometown?: Maybe<Array<Hometown>>;
  longDescription?: Maybe<Scalars['String']['output']>;
  shortDescription?: Maybe<Scalars['String']['output']>;
};

export type EmceeEdge = {
  __typename?: 'EmceeEdge';
  node: Emcee;
};

export type EmceeFilterInput = {
  alias?: InputMaybe<StringFilterInput>;
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};

export type EmceeLeagueStats = {
  __typename?: 'EmceeLeagueStats';
  byType: TypeStats;
  overall: BattleStats;
};

export type EmceeStats = {
  __typename?: 'EmceeStats';
  byLeague: Array<LeagueStats>;
  byType: TypeStats;
  overall: BattleStats;
};

export type EmceeTypeStats = {
  __typename?: 'EmceeTypeStats';
  byLeague: Array<LeagueStats>;
  overall: BattleStats;
};

export type Event = {
  __typename?: 'Event';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  date: Scalars['DateTime']['output'];
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  imageSource?: Maybe<Scalars['String']['output']>;
  isComplete: Scalars['Boolean']['output'];
  league?: Maybe<League>;
  location?: Maybe<Location>;
  name: Scalars['String']['output'];
  slug?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
};

export type EventConnection = {
  __typename?: 'EventConnection';
  edges: Array<EventEdge>;
  pageInfo: PageInfo;
};

export type EventEdge = {
  __typename?: 'EventEdge';
  node: Event;
};

export type EventFilterInput = {
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<StringFilterInput>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};

export type EventSelect = {
  __typename?: 'EventSelect';
  _id: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type FeaturedBattle = {
  __typename?: 'FeaturedBattle';
  _id: Scalars['String']['output'];
  battle: Battle;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  monthYear: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
};

export type Feedback = {
  __typename?: 'Feedback';
  _id: Scalars['String']['output'];
  content: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy?: Maybe<User>;
  field?: Maybe<FeedbackField>;
  ipAddress: Scalars['String']['output'];
  page: FeedbackPage;
  pageId: Scalars['String']['output'];
  slug?: Maybe<Scalars['String']['output']>;
  status: FeedbackStatus;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
};

export type FeedbackConnection = {
  __typename?: 'FeedbackConnection';
  edges: Array<FeedbackEdge>;
  pageInfo: PageInfo;
};

export type FeedbackEdge = {
  __typename?: 'FeedbackEdge';
  node: Feedback;
};

/** Valid fields for page-specific feedback */
export enum FeedbackField {
  About = 'ABOUT',
  Address = 'ADDRESS',
  Alias = 'ALIAS',
  Email = 'EMAIL',
  Facebook = 'FACEBOOK',
  FirstName = 'FIRST_NAME',
  Hometown = 'HOMETOWN',
  Instagram = 'INSTAGRAM',
  LastName = 'LAST_NAME',
  Location = 'LOCATION',
  LongDescription = 'LONG_DESCRIPTION',
  Phone = 'PHONE',
  ShortDescription = 'SHORT_DESCRIPTION',
  Spotify = 'SPOTIFY',
  Twitter = 'TWITTER',
  Youtube = 'YOUTUBE',
}

export type FeedbackFilterInput = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
  status?: InputMaybe<FeedbackStatus>;
};

/** The page where feedback was submitted */
export enum FeedbackPage {
  Battle = 'BATTLE',
  Emcee = 'EMCEE',
  League = 'LEAGUE',
  Location = 'LOCATION',
  Verse = 'VERSE',
}

export type FeedbackStatsResponse = {
  __typename?: 'FeedbackStatsResponse';
  battle: Scalars['Int']['output'];
  emcee: Scalars['Int']['output'];
  league: Scalars['Int']['output'];
  location: Scalars['Int']['output'];
  total: Scalars['Int']['output'];
  verse: Scalars['Int']['output'];
};

/** The status of the feedback */
export enum FeedbackStatus {
  Approved = 'APPROVED',
  Pending = 'PENDING',
  Rejected = 'REJECTED',
}

export type FeedbackSuccessResponse = {
  __typename?: 'FeedbackSuccessResponse';
  success: Scalars['Boolean']['output'];
};

export type FilterInput = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  queryField?: InputMaybe<Scalars['String']['input']>;
  searchText?: InputMaybe<Scalars['String']['input']>;
};

export type Founder = {
  __typename?: 'Founder';
  _id: Scalars['String']['output'];
  alias: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  facebook?: Maybe<Scalars['String']['output']>;
  firstName?: Maybe<Scalars['String']['output']>;
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  imageSource?: Maybe<Scalars['String']['output']>;
  instagram?: Maybe<Scalars['String']['output']>;
  lastName?: Maybe<Scalars['String']['output']>;
  slug?: Maybe<Scalars['String']['output']>;
  twitter?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
  website?: Maybe<Scalars['String']['output']>;
};

export type FounderConnection = {
  __typename?: 'FounderConnection';
  edges: Array<FounderEdge>;
  pageInfo: PageInfo;
};

export type FounderEdge = {
  __typename?: 'FounderEdge';
  node: Founder;
};

export type FounderFilterInput = {
  alias?: InputMaybe<StringFilterInput>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};

export type Hometown = {
  __typename?: 'Hometown';
  city?: Maybe<Scalars['String']['output']>;
  province: Scalars['String']['output'];
  region: Scalars['String']['output'];
};

export type HometownInput = {
  city?: InputMaybe<Scalars['String']['input']>;
  province: Scalars['String']['input'];
};

export type ImageCount = {
  __typename?: 'ImageCount';
  mongodb: Scalars['Int']['output'];
  s3: Scalars['Int']['output'];
  tally: Scalars['Boolean']['output'];
};

export type Judge = {
  __typename?: 'Judge';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  name: Scalars['String']['output'];
  slug?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
};

export type JudgeConnection = {
  __typename?: 'JudgeConnection';
  edges: Array<JudgeEdge>;
  pageInfo: PageInfo;
};

export type JudgeEdge = {
  __typename?: 'JudgeEdge';
  node: Judge;
};

export type JudgeFilterInput = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<StringFilterInput>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};

export type JudgeRef = {
  __typename?: 'JudgeRef';
  alias: Scalars['String']['output'];
  id: Scalars['String']['output'];
};

export type JudgingEntry = {
  __typename?: 'JudgingEntry';
  content: Scalars['String']['output'];
  judge: JudgeRef;
  votedFor: Array<Scalars['String']['output']>;
};

export type League = {
  __typename?: 'League';
  _id: Scalars['String']['output'];
  about?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  facebook?: Maybe<Scalars['String']['output']>;
  founder?: Maybe<Array<Founder>>;
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  imageSource?: Maybe<Scalars['String']['output']>;
  instagram?: Maybe<Scalars['String']['output']>;
  isComplete: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  slug?: Maybe<Scalars['String']['output']>;
  twitter?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
  website?: Maybe<Scalars['String']['output']>;
};

export type LeagueConnection = {
  __typename?: 'LeagueConnection';
  edges: Array<LeagueEdge>;
  pageInfo: PageInfo;
};

export type LeagueEdge = {
  __typename?: 'LeagueEdge';
  node: League;
};

export type LeagueFilterInput = {
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<StringFilterInput>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};

export type LeagueStats = {
  __typename?: 'LeagueStats';
  leagueId: Scalars['String']['output'];
  leagueName: Scalars['String']['output'];
  stats: LeagueTypeStats;
};

export type LeagueTypeStats = {
  __typename?: 'LeagueTypeStats';
  FIVE_VS_FIVE: BattleStats;
  ONE_VS_ONE: BattleStats;
  ROYAL_RUMBLE: BattleStats;
  THREE_VS_THREE: BattleStats;
  TWO_VS_TWO: BattleStats;
};

export type LineRhymeTag = {
  __typename?: 'LineRhymeTag';
  id: Scalars['String']['output'];
  lineId: Scalars['Int']['output'];
  syllables: Array<RhymeSyllable>;
};

export type LineRhymeTagInput = {
  id: Scalars['String']['input'];
  lineId: Scalars['Int']['input'];
  syllables: Array<RhymeSyllableInput>;
};

export type Location = {
  __typename?: 'Location';
  _id: Scalars['String']['output'];
  address: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  email?: Maybe<Scalars['String']['output']>;
  googleEmbedUrl?: Maybe<Scalars['String']['output']>;
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  imageSource?: Maybe<Scalars['String']['output']>;
  isComplete: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  phone?: Maybe<Scalars['String']['output']>;
  province: Scalars['String']['output'];
  region: Scalars['String']['output'];
  slug?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
};

export type LocationConnection = {
  __typename?: 'LocationConnection';
  edges: Array<LocationEdge>;
  pageInfo: PageInfo;
};

export type LocationEdge = {
  __typename?: 'LocationEdge';
  node: Location;
};

export type LocationFilterInput = {
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<StringFilterInput>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};

export type LoginUserInput = {
  emailAddress: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type Mutation = {
  __typename?: 'Mutation';
  archiveContact: Contact;
  createBattle: Battle;
  createContact: ContactSuccessResponse;
  createCreator: Creator;
  createEmcee: Emcee;
  createEvent: Event;
  createFeedback: FeedbackSuccessResponse;
  createFounder: Founder;
  createJudge: Judge;
  createLeague: League;
  createLocation: Location;
  createReppin: Reppin;
  createTechnique: Technique;
  createUser: User;
  deleteBattle: Scalars['Boolean']['output'];
  deleteContact: Scalars['Boolean']['output'];
  deleteCreator: Scalars['Boolean']['output'];
  deleteEmcee: Scalars['Boolean']['output'];
  deleteEvent: Scalars['Boolean']['output'];
  deleteFeaturedBattle: Scalars['Boolean']['output'];
  deleteFeedback: Scalars['Boolean']['output'];
  deleteFounder: Scalars['Boolean']['output'];
  deleteLeague: Scalars['Boolean']['output'];
  deleteLocation: Scalars['Boolean']['output'];
  deleteReppin: Scalars['Boolean']['output'];
  deleteTechnique: Scalars['Boolean']['output'];
  deleteUser: Scalars['Boolean']['output'];
  generateVerse: Scalars['Boolean']['output'];
  loginUser: AuthResponse;
  setFeaturedBattle: FeaturedBattle;
  updateBattle: Battle;
  updateBattleJudges: Scalars['Boolean']['output'];
  updateBattleStatus: Scalars['Boolean']['output'];
  updateBattleVerse: Scalars['Boolean']['output'];
  updateBattleVerses: Scalars['Boolean']['output'];
  updateCreator: Creator;
  updateEmcee: Emcee;
  updateEvent: Event;
  updateFeedback: Feedback;
  updateFeedbackStatus: Feedback;
  updateFounder: Founder;
  updateJudge: Judge;
  updateLeague: League;
  updateLocation: Location;
  updateReppin: Reppin;
  updateSiteSetting: SiteSettings;
  updateTechnique: Technique;
  updateUser: User;
};

export type MutationArchiveContactArgs = {
  id: Scalars['String']['input'];
};

export type MutationCreateBattleArgs = {
  input: CreateBattleInput;
};

export type MutationCreateContactArgs = {
  input: CreateContactInput;
};

export type MutationCreateCreatorArgs = {
  input: CreateCreatorInput;
};

export type MutationCreateEmceeArgs = {
  input: CreateEmceeInput;
};

export type MutationCreateEventArgs = {
  input: CreateEventInput;
};

export type MutationCreateFeedbackArgs = {
  input: CreateFeedbackInput;
};

export type MutationCreateFounderArgs = {
  input: CreateFounderInput;
};

export type MutationCreateJudgeArgs = {
  input: CreateJudgeInput;
};

export type MutationCreateLeagueArgs = {
  input: CreateLeagueInput;
};

export type MutationCreateLocationArgs = {
  input: CreateLocationInput;
};

export type MutationCreateReppinArgs = {
  input: CreateReppinInput;
};

export type MutationCreateTechniqueArgs = {
  input: CreateTechniqueInput;
};

export type MutationCreateUserArgs = {
  input: CreateUserInput;
};

export type MutationDeleteBattleArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteContactArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteCreatorArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteEmceeArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteEventArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteFeaturedBattleArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteFeedbackArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteFounderArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteLeagueArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteLocationArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteReppinArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteTechniqueArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteUserArgs = {
  id: Scalars['String']['input'];
};

export type MutationGenerateVerseArgs = {
  id: Scalars['String']['input'];
};

export type MutationLoginUserArgs = {
  input: LoginUserInput;
};

export type MutationSetFeaturedBattleArgs = {
  input: SetFeaturedBattleInput;
};

export type MutationUpdateBattleArgs = {
  id: Scalars['String']['input'];
  input: UpdateBattleInput;
};

export type MutationUpdateBattleJudgesArgs = {
  input: UpdateBattleJudgesInput;
};

export type MutationUpdateBattleStatusArgs = {
  id: Scalars['String']['input'];
  status: VerseStatus;
};

export type MutationUpdateBattleVerseArgs = {
  id: Scalars['String']['input'];
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  verse: Scalars['String']['input'];
};

export type MutationUpdateBattleVersesArgs = {
  id: Scalars['String']['input'];
  references?: InputMaybe<Array<VerseReferenceInput>>;
  rhymeTags?: InputMaybe<Array<LineRhymeTagInput>>;
  verseGroups?: InputMaybe<Array<VerseGroupInput>>;
  verses: Array<VerseLineInput>;
};

export type MutationUpdateCreatorArgs = {
  id: Scalars['String']['input'];
  input: UpdateCreatorInput;
};

export type MutationUpdateEmceeArgs = {
  id: Scalars['String']['input'];
  input: UpdateEmceeInput;
};

export type MutationUpdateEventArgs = {
  id: Scalars['String']['input'];
  input: UpdateEventInput;
};

export type MutationUpdateFeedbackArgs = {
  id: Scalars['String']['input'];
  input: UpdateFeedbackInput;
};

export type MutationUpdateFeedbackStatusArgs = {
  id: Scalars['String']['input'];
  status: FeedbackStatus;
};

export type MutationUpdateFounderArgs = {
  id: Scalars['String']['input'];
  input: UpdateFounderInput;
};

export type MutationUpdateJudgeArgs = {
  id: Scalars['String']['input'];
  input: UpdateJudgeInput;
};

export type MutationUpdateLeagueArgs = {
  id: Scalars['String']['input'];
  input: UpdateLeagueInput;
};

export type MutationUpdateLocationArgs = {
  id: Scalars['String']['input'];
  input: UpdateLocationInput;
};

export type MutationUpdateReppinArgs = {
  id: Scalars['String']['input'];
  input: UpdateReppinInput;
};

export type MutationUpdateSiteSettingArgs = {
  id: Scalars['String']['input'];
  input: UpdateSiteSettingInput;
};

export type MutationUpdateTechniqueArgs = {
  id: Scalars['String']['input'];
  input: UpdateTechniqueInput;
};

export type MutationUpdateUserArgs = {
  id: Scalars['String']['input'];
  input: UpdateUserInput;
};

export type PageInfo = {
  __typename?: 'PageInfo';
  currentPage?: Maybe<Scalars['Int']['output']>;
  endCursor?: Maybe<Scalars['String']['output']>;
  hasNextPage: Scalars['Boolean']['output'];
  hasPreviousPage: Scalars['Boolean']['output'];
  startCursor?: Maybe<Scalars['String']['output']>;
  totalCount?: Maybe<Scalars['Int']['output']>;
  totalPages?: Maybe<Scalars['Int']['output']>;
};

export type Province = {
  __typename?: 'Province';
  id: Scalars['String']['output'];
  name: Scalars['String']['output'];
  region: Scalars['String']['output'];
};

export type Query = {
  __typename?: 'Query';
  battle: Battle;
  battles: BattleConnection;
  cities: Array<City>;
  contact: Contact;
  contacts: ContactConnection;
  creator: Creator;
  creators: CreatorConnection;
  devStats: DevStats;
  emcee: Emcee;
  emceeLeagueStats: EmceeLeagueStats;
  emceeStats: EmceeStats;
  emceeTypeStats: EmceeTypeStats;
  emcees: EmceeConnection;
  event: Event;
  events: EventConnection;
  featuredBattleOfMonth?: Maybe<FeaturedBattle>;
  featuredBattles: Array<FeaturedBattle>;
  feedback: Feedback;
  feedbacks: FeedbackConnection;
  founder: Founder;
  founders: FounderConnection;
  getAllEvents: Array<EventSelect>;
  getBattleBySlug: Battle;
  getEmceeBattles: Array<Battle>;
  getEmceeById: EmceeDetails;
  getEmceeBySlug: Emcee;
  getEmceesById: Array<Emcee>;
  getEventBattles: Array<Battle>;
  getEventByLeague: EventConnection;
  getEventByLocation: Array<Event>;
  getEventBySlug: Event;
  getFeedbackStats: FeedbackStatsResponse;
  getFounderBySlug: Founder;
  getJudgesById: Array<Judge>;
  getLeagueBySlug: League;
  getReppinBySlug: Reppin;
  getTechniqueBySlug: Technique;
  getUserRole: UserRoleResponse;
  judges: JudgeConnection;
  league: League;
  leagues: LeagueConnection;
  location: Location;
  locationBySlug: Location;
  locations: LocationConnection;
  provinces: Array<Province>;
  recentBattlesWithVerses: Array<Battle>;
  regions: Array<Region>;
  reppin: Reppin;
  reppins: ReppinConnection;
  searchVerseGroups: Array<VerseGroup>;
  siteSetting: SiteSettings;
  siteSettings: Array<SiteSettings>;
  technique: Technique;
  techniques: TechniqueConnection;
  user: User;
  users: UserConnection;
};

export type QueryBattleArgs = {
  _id: Scalars['String']['input'];
};

export type QueryBattlesArgs = {
  filters?: InputMaybe<BattleFilterInput>;
};

export type QueryContactArgs = {
  _id: Scalars['String']['input'];
};

export type QueryContactsArgs = {
  filters?: InputMaybe<ContactFilterInput>;
};

export type QueryCreatorArgs = {
  _id: Scalars['String']['input'];
};

export type QueryCreatorsArgs = {
  filters?: InputMaybe<FilterInput>;
};

export type QueryDevStatsArgs = {
  collections?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type QueryEmceeArgs = {
  _id: Scalars['String']['input'];
};

export type QueryEmceeLeagueStatsArgs = {
  leagueId: Scalars['String']['input'];
  participantId: Scalars['String']['input'];
};

export type QueryEmceeStatsArgs = {
  participantId: Scalars['String']['input'];
};

export type QueryEmceeTypeStatsArgs = {
  participantId: Scalars['String']['input'];
  type: BattleType;
};

export type QueryEmceesArgs = {
  filters?: InputMaybe<EmceeFilterInput>;
};

export type QueryEventArgs = {
  _id: Scalars['String']['input'];
};

export type QueryEventsArgs = {
  filters?: InputMaybe<EventFilterInput>;
};

export type QueryFeaturedBattleOfMonthArgs = {
  monthYear?: InputMaybe<Scalars['String']['input']>;
};

export type QueryFeedbackArgs = {
  _id: Scalars['String']['input'];
};

export type QueryFeedbacksArgs = {
  filters?: InputMaybe<FeedbackFilterInput>;
};

export type QueryFounderArgs = {
  _id: Scalars['String']['input'];
};

export type QueryFoundersArgs = {
  filters?: InputMaybe<FounderFilterInput>;
};

export type QueryGetBattleBySlugArgs = {
  slug: Scalars['String']['input'];
};

export type QueryGetEmceeBattlesArgs = {
  emceeId: Scalars['String']['input'];
};

export type QueryGetEmceeByIdArgs = {
  id: Scalars['String']['input'];
};

export type QueryGetEmceeBySlugArgs = {
  slug: Scalars['String']['input'];
};

export type QueryGetEmceesByIdArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type QueryGetEventBattlesArgs = {
  eventId: Scalars['String']['input'];
};

export type QueryGetEventByLeagueArgs = {
  filters?: InputMaybe<EventFilterInput>;
  leagueId: Scalars['String']['input'];
};

export type QueryGetEventByLocationArgs = {
  locationId: Scalars['String']['input'];
};

export type QueryGetEventBySlugArgs = {
  slug: Scalars['String']['input'];
};

export type QueryGetFounderBySlugArgs = {
  slug: Scalars['String']['input'];
};

export type QueryGetJudgesByIdArgs = {
  ids: Array<Scalars['String']['input']>;
};

export type QueryGetLeagueBySlugArgs = {
  slug: Scalars['String']['input'];
};

export type QueryGetReppinBySlugArgs = {
  slug: Scalars['String']['input'];
};

export type QueryGetTechniqueBySlugArgs = {
  slug: Scalars['String']['input'];
};

export type QueryGetUserRoleArgs = {
  id: Scalars['String']['input'];
};

export type QueryJudgesArgs = {
  filters?: InputMaybe<JudgeFilterInput>;
};

export type QueryLeagueArgs = {
  _id: Scalars['String']['input'];
};

export type QueryLeaguesArgs = {
  filters?: InputMaybe<LeagueFilterInput>;
};

export type QueryLocationArgs = {
  _id: Scalars['String']['input'];
};

export type QueryLocationBySlugArgs = {
  slug: Scalars['String']['input'];
};

export type QueryLocationsArgs = {
  filters?: InputMaybe<LocationFilterInput>;
};

export type QueryRecentBattlesWithVersesArgs = {
  input?: InputMaybe<RecentBattlesWithVersesInput>;
};

export type QueryReppinArgs = {
  _id: Scalars['String']['input'];
};

export type QueryReppinsArgs = {
  filters?: InputMaybe<ReppinFilterInput>;
};

export type QuerySearchVerseGroupsArgs = {
  battleId?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  query?: InputMaybe<Scalars['String']['input']>;
};

export type QuerySiteSettingArgs = {
  _id: Scalars['String']['input'];
};

export type QuerySiteSettingsArgs = {
  filters?: InputMaybe<SiteSettingFilterInput>;
};

export type QueryTechniqueArgs = {
  _id: Scalars['String']['input'];
};

export type QueryTechniquesArgs = {
  filters?: InputMaybe<TechniqueFilterInput>;
};

export type QueryUserArgs = {
  id: Scalars['String']['input'];
};

export type QueryUsersArgs = {
  filters?: InputMaybe<FilterInput>;
};

export type RecentBattlesWithVersesInput = {
  league?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
};

export type Region = {
  __typename?: 'Region';
  id: Scalars['String']['output'];
  label: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type Reppin = {
  __typename?: 'Reppin';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  imageSource?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  slug?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
};

export type ReppinConnection = {
  __typename?: 'ReppinConnection';
  edges: Array<ReppinEdge>;
  pageInfo: PageInfo;
};

export type ReppinEdge = {
  __typename?: 'ReppinEdge';
  node: Reppin;
};

export type ReppinFilterInput = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<StringFilterInput>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};

export type RhymeSyllable = {
  __typename?: 'RhymeSyllable';
  color: Scalars['String']['output'];
  end: Scalars['Int']['output'];
  start: Scalars['Int']['output'];
  word: Scalars['String']['output'];
};

export type RhymeSyllableInput = {
  color: Scalars['String']['input'];
  end: Scalars['Int']['input'];
  start: Scalars['Int']['input'];
  word: Scalars['String']['input'];
};

export type SetFeaturedBattleInput = {
  battleId: Scalars['String']['input'];
  monthYear: Scalars['String']['input'];
};

export type SiteSettingFilterInput = {
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
};

export type SiteSettings = {
  __typename?: 'SiteSettings';
  _id: Scalars['String']['output'];
  content: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy?: Maybe<User>;
  type: SiteSettingsType;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
};

export enum SiteSettingsType {
  About = 'ABOUT',
  CopyrightDisclaimer = 'COPYRIGHT_DISCLAIMER',
  PrivacyPolicy = 'PRIVACY_POLICY',
  TermsAndConditions = 'TERMS_AND_CONDITIONS',
}

export type StringFilterInput = {
  contains?: InputMaybe<Scalars['String']['input']>;
  endsWith?: InputMaybe<Scalars['String']['input']>;
  equals?: InputMaybe<Scalars['String']['input']>;
  notContains?: InputMaybe<Scalars['String']['input']>;
  startsWith?: InputMaybe<Scalars['String']['input']>;
};

export type Technique = {
  __typename?: 'Technique';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  name: Scalars['String']['output'];
  slug?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
};

export type TechniqueConnection = {
  __typename?: 'TechniqueConnection';
  edges: Array<TechniqueEdge>;
  pageInfo: PageInfo;
};

export type TechniqueEdge = {
  __typename?: 'TechniqueEdge';
  node: Technique;
};

export type TechniqueFilterInput = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<StringFilterInput>;
  page?: InputMaybe<Scalars['Int']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};

export type TypeStats = {
  __typename?: 'TypeStats';
  FIVE_VS_FIVE: BattleStats;
  ONE_VS_ONE: BattleStats;
  ROYAL_RUMBLE: BattleStats;
  THREE_VS_THREE: BattleStats;
  TWO_VS_TWO: BattleStats;
};

export type UpdateBattleInput = {
  emcees?: InputMaybe<Array<Scalars['String']['input']>>;
  event?: InputMaybe<Scalars['String']['input']>;
  hashtags?: InputMaybe<Array<Scalars['String']['input']>>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  promo?: InputMaybe<Scalars['Boolean']['input']>;
  type?: InputMaybe<BattleType>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  verseIsComplete?: InputMaybe<Scalars['Boolean']['input']>;
  winners?: InputMaybe<Array<Scalars['String']['input']>>;
  youtubeVideoUrls?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type UpdateBattleJudgeInput = {
  alias: Scalars['String']['input'];
  content: Scalars['String']['input'];
  judgeId?: InputMaybe<Scalars['String']['input']>;
  votedFor: Array<Scalars['String']['input']>;
};

export type UpdateBattleJudgesInput = {
  battleId: Scalars['String']['input'];
  judging: Array<UpdateBattleJudgeInput>;
};

export type UpdateCreatorInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  title?: InputMaybe<Array<Scalars['String']['input']>>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateEmceeInput = {
  accolades?: InputMaybe<Array<Scalars['String']['input']>>;
  alias?: InputMaybe<Scalars['String']['input']>;
  facebook?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  hometown?: InputMaybe<Array<HometownInput>>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  longDescription?: InputMaybe<Scalars['String']['input']>;
  otherAliases?: InputMaybe<Array<Scalars['String']['input']>>;
  reppin?: InputMaybe<Array<Scalars['String']['input']>>;
  shortDescription?: InputMaybe<Scalars['String']['input']>;
  spotify?: InputMaybe<Scalars['String']['input']>;
  techniques?: InputMaybe<Array<Scalars['String']['input']>>;
  twitter?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  youtube?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateEventInput = {
  date?: InputMaybe<Scalars['DateTime']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  location?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateFeedbackInput = {
  content?: InputMaybe<Scalars['String']['input']>;
  page?: InputMaybe<FeedbackPage>;
  pageId?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateFounderInput = {
  alias?: InputMaybe<Scalars['String']['input']>;
  facebook?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  twitter?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  website?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateJudgeInput = {
  name?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateLeagueInput = {
  about?: InputMaybe<Scalars['String']['input']>;
  facebook?: InputMaybe<Scalars['String']['input']>;
  founder?: InputMaybe<Array<Scalars['String']['input']>>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  twitter?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  website?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateLocationInput = {
  address?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  googleEmbedUrl?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  isComplete?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  province?: InputMaybe<Scalars['String']['input']>;
  region?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateReppinInput = {
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateSiteSettingInput = {
  content: Scalars['String']['input'];
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateTechniqueInput = {
  name?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateUserInput = {
  emailAddress?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  username?: InputMaybe<Scalars['String']['input']>;
};

export type User = {
  __typename?: 'User';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy?: Maybe<User>;
  emailAddress: Scalars['String']['output'];
  emailVerified: Scalars['Boolean']['output'];
  firstName: Scalars['String']['output'];
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  ipAddress?: Maybe<Scalars['String']['output']>;
  lastName: Scalars['String']['output'];
  password: Scalars['String']['output'];
  role: Scalars['String']['output'];
  signedInVia: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
  username: Scalars['String']['output'];
};

export type UserConnection = {
  __typename?: 'UserConnection';
  edges: Array<UserEdge>;
  pageInfo: PageInfo;
};

export type UserEdge = {
  __typename?: 'UserEdge';
  node: User;
};

export type UserRoleResponse = {
  __typename?: 'UserRoleResponse';
  role: Scalars['String']['output'];
};

export type VerseGroup = {
  __typename?: 'VerseGroup';
  battleId?: Maybe<Scalars['String']['output']>;
  battleName?: Maybe<Scalars['String']['output']>;
  endLineId: Scalars['Int']['output'];
  endLineUid?: Maybe<Scalars['String']['output']>;
  explanation?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  label?: Maybe<Scalars['String']['output']>;
  roundNumber: Scalars['Int']['output'];
  speaker: Scalars['String']['output'];
  startLineId: Scalars['Int']['output'];
  startLineUid?: Maybe<Scalars['String']['output']>;
  techniques: Array<Scalars['String']['output']>;
};

export type VerseGroupInput = {
  endLineId: Scalars['Int']['input'];
  endLineUid?: InputMaybe<Scalars['String']['input']>;
  explanation?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['String']['input'];
  label?: InputMaybe<Scalars['String']['input']>;
  roundNumber: Scalars['Int']['input'];
  speaker: Scalars['String']['input'];
  startLineId: Scalars['Int']['input'];
  startLineUid?: InputMaybe<Scalars['String']['input']>;
  techniques: Array<Scalars['String']['input']>;
};

export type VerseLine = {
  __typename?: 'VerseLine';
  id: Scalars['Int']['output'];
  roundNumber?: Maybe<Scalars['Int']['output']>;
  speaker: Scalars['String']['output'];
  text: Scalars['String']['output'];
  timestamp: Scalars['Int']['output'];
  uid?: Maybe<Scalars['String']['output']>;
};

export type VerseLineInput = {
  id: Scalars['Int']['input'];
  roundNumber?: InputMaybe<Scalars['Int']['input']>;
  speaker: Scalars['String']['input'];
  text: Scalars['String']['input'];
  timestamp: Scalars['Int']['input'];
  uid?: InputMaybe<Scalars['String']['input']>;
};

export type VerseReference = {
  __typename?: 'VerseReference';
  end?: Maybe<Scalars['Int']['output']>;
  externalLabel?: Maybe<Scalars['String']['output']>;
  externalUrl?: Maybe<Scalars['String']['output']>;
  id: Scalars['String']['output'];
  kind: VerseReferenceKind;
  lineId?: Maybe<Scalars['Int']['output']>;
  lineUid?: Maybe<Scalars['String']['output']>;
  scope: VerseReferenceScope;
  start?: Maybe<Scalars['Int']['output']>;
  targetBattleId?: Maybe<Scalars['String']['output']>;
  targetEmceeId?: Maybe<Scalars['String']['output']>;
  targetEventId?: Maybe<Scalars['String']['output']>;
  targetLeagueId?: Maybe<Scalars['String']['output']>;
  targetLineId?: Maybe<Scalars['Int']['output']>;
  targetLineUid?: Maybe<Scalars['String']['output']>;
  targetVerseGroupId?: Maybe<Scalars['String']['output']>;
  verseGroupId?: Maybe<Scalars['String']['output']>;
};

export type VerseReferenceInput = {
  end?: InputMaybe<Scalars['Int']['input']>;
  externalLabel?: InputMaybe<Scalars['String']['input']>;
  externalUrl?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['String']['input'];
  kind: VerseReferenceKind;
  lineId?: InputMaybe<Scalars['Int']['input']>;
  lineUid?: InputMaybe<Scalars['String']['input']>;
  scope: VerseReferenceScope;
  start?: InputMaybe<Scalars['Int']['input']>;
  targetBattleId?: InputMaybe<Scalars['String']['input']>;
  targetEmceeId?: InputMaybe<Scalars['String']['input']>;
  targetEventId?: InputMaybe<Scalars['String']['input']>;
  targetLeagueId?: InputMaybe<Scalars['String']['input']>;
  targetLineId?: InputMaybe<Scalars['Int']['input']>;
  targetLineUid?: InputMaybe<Scalars['String']['input']>;
  targetVerseGroupId?: InputMaybe<Scalars['String']['input']>;
  verseGroupId?: InputMaybe<Scalars['String']['input']>;
};

/** What a verse reference points to */
export enum VerseReferenceKind {
  External = 'EXTERNAL',
  HighlightBattle = 'HIGHLIGHT_BATTLE',
  HighlightEmcee = 'HIGHLIGHT_EMCEE',
  HighlightEvent = 'HIGHLIGHT_EVENT',
  HighlightLeague = 'HIGHLIGHT_LEAGUE',
  HighlightVerseGroup = 'HIGHLIGHT_VERSE_GROUP',
  LineParody = 'LINE_PARODY',
  LineReference = 'LINE_REFERENCE',
  LineVerseGroup = 'LINE_VERSE_GROUP',
  VerseGroupParody = 'VERSE_GROUP_PARODY',
}

/** Where a verse reference is attached */
export enum VerseReferenceScope {
  Highlight = 'HIGHLIGHT',
  Line = 'LINE',
  VerseGroup = 'VERSE_GROUP',
}

/** The status of the battle */
export enum VerseStatus {
  Empty = 'EMPTY',
  InProgress = 'IN_PROGRESS',
  Published = 'PUBLISHED',
}

export type LoginUserMutationVariables = Exact<{
  input: LoginUserInput;
}>;

export type LoginUserMutation = {
  __typename?: 'Mutation';
  loginUser: { __typename?: 'AuthResponse'; token: string };
};

export type CreateBattleMutationVariables = Exact<{
  input: CreateBattleInput;
}>;

export type CreateBattleMutation = {
  __typename?: 'Mutation';
  createBattle: { __typename?: 'Battle'; _id: string };
};

export type DeleteBattleMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteBattleMutation = { __typename?: 'Mutation'; deleteBattle: boolean };

export type UpdateBattleMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: UpdateBattleInput;
}>;

export type UpdateBattleMutation = {
  __typename?: 'Mutation';
  updateBattle: { __typename?: 'Battle'; _id: string };
};

export type UpdateBattleStatusMutationVariables = Exact<{
  id: Scalars['String']['input'];
  status: VerseStatus;
}>;

export type UpdateBattleStatusMutation = { __typename?: 'Mutation'; updateBattleStatus: boolean };

export type UpdateBattleVerseMutationVariables = Exact<{
  id: Scalars['String']['input'];
  verse: Scalars['String']['input'];
  updatedBy?: InputMaybe<Scalars['String']['input']>;
}>;

export type UpdateBattleVerseMutation = { __typename?: 'Mutation'; updateBattleVerse: boolean };

export type UpdateBattleVersesMutationVariables = Exact<{
  id: Scalars['String']['input'];
  verses: Array<VerseLineInput> | VerseLineInput;
  verseGroups?: InputMaybe<Array<VerseGroupInput> | VerseGroupInput>;
  rhymeTags?: InputMaybe<Array<LineRhymeTagInput> | LineRhymeTagInput>;
  references?: InputMaybe<Array<VerseReferenceInput> | VerseReferenceInput>;
}>;

export type UpdateBattleVersesMutation = { __typename?: 'Mutation'; updateBattleVerses: boolean };

export type GenerateBattleVerseMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type GenerateBattleVerseMutation = { __typename?: 'Mutation'; generateVerse: boolean };

export type UpdateBattleJudgesMutationVariables = Exact<{
  input: UpdateBattleJudgesInput;
}>;

export type UpdateBattleJudgesMutation = { __typename?: 'Mutation'; updateBattleJudges: boolean };

export type ArchiveContactMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type ArchiveContactMutation = {
  __typename?: 'Mutation';
  archiveContact: { __typename?: 'Contact'; _id: string; archived: boolean };
};

export type DeleteContactMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteContactMutation = { __typename?: 'Mutation'; deleteContact: boolean };

export type CreateEmceeMutationVariables = Exact<{
  input: CreateEmceeInput;
}>;

export type CreateEmceeMutation = {
  __typename?: 'Mutation';
  createEmcee: { __typename?: 'Emcee'; _id: string };
};

export type DeleteEmceeMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteEmceeMutation = { __typename?: 'Mutation'; deleteEmcee: boolean };

export type UpdateEmceeMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: UpdateEmceeInput;
}>;

export type UpdateEmceeMutation = {
  __typename?: 'Mutation';
  updateEmcee: { __typename?: 'Emcee'; _id: string };
};

export type CreateEventMutationVariables = Exact<{
  input: CreateEventInput;
}>;

export type CreateEventMutation = {
  __typename?: 'Mutation';
  createEvent: { __typename?: 'Event'; _id: string };
};

export type DeleteEventMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteEventMutation = { __typename?: 'Mutation'; deleteEvent: boolean };

export type UpdateEventMutationVariables = Exact<{
  input: UpdateEventInput;
  id: Scalars['String']['input'];
}>;

export type UpdateEventMutation = {
  __typename?: 'Mutation';
  updateEvent: { __typename?: 'Event'; _id: string };
};

export type SetFeaturedBattleMutationVariables = Exact<{
  input: SetFeaturedBattleInput;
}>;

export type SetFeaturedBattleMutation = {
  __typename?: 'Mutation';
  setFeaturedBattle: {
    __typename?: 'FeaturedBattle';
    _id: string;
    monthYear: string;
    battle: { __typename?: 'Battle'; _id: string; name: string };
  };
};

export type DeleteFeaturedBattleMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteFeaturedBattleMutation = {
  __typename?: 'Mutation';
  deleteFeaturedBattle: boolean;
};

export type DeleteFeedbackMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteFeedbackMutation = { __typename?: 'Mutation'; deleteFeedback: boolean };

export type UpdateFeedbackStatusMutationVariables = Exact<{
  id: Scalars['String']['input'];
  status: FeedbackStatus;
}>;

export type UpdateFeedbackStatusMutation = {
  __typename?: 'Mutation';
  updateFeedbackStatus: { __typename?: 'Feedback'; _id: string };
};

export type CreateFounderMutationVariables = Exact<{
  input: CreateFounderInput;
}>;

export type CreateFounderMutation = {
  __typename?: 'Mutation';
  createFounder: { __typename?: 'Founder'; _id: string };
};

export type DeleteFounderMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteFounderMutation = { __typename?: 'Mutation'; deleteFounder: boolean };

export type UpdateFounderMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: UpdateFounderInput;
}>;

export type UpdateFounderMutation = {
  __typename?: 'Mutation';
  updateFounder: { __typename?: 'Founder'; _id: string };
};

export type CreateLeagueMutationVariables = Exact<{
  input: CreateLeagueInput;
}>;

export type CreateLeagueMutation = {
  __typename?: 'Mutation';
  createLeague: { __typename?: 'League'; _id: string };
};

export type DeleteLeagueMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteLeagueMutation = { __typename?: 'Mutation'; deleteLeague: boolean };

export type UpdateLeagueMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: UpdateLeagueInput;
}>;

export type UpdateLeagueMutation = {
  __typename?: 'Mutation';
  updateLeague: { __typename?: 'League'; _id: string };
};

export type CreateLocationMutationVariables = Exact<{
  input: CreateLocationInput;
}>;

export type CreateLocationMutation = {
  __typename?: 'Mutation';
  createLocation: { __typename?: 'Location'; _id: string };
};

export type DeleteLocationMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteLocationMutation = { __typename?: 'Mutation'; deleteLocation: boolean };

export type UpdateLocationMutationVariables = Exact<{
  input: UpdateLocationInput;
  id: Scalars['String']['input'];
}>;

export type UpdateLocationMutation = {
  __typename?: 'Mutation';
  updateLocation: { __typename?: 'Location'; _id: string };
};

export type CreateReppinMutationVariables = Exact<{
  input: CreateReppinInput;
}>;

export type CreateReppinMutation = {
  __typename?: 'Mutation';
  createReppin: { __typename?: 'Reppin'; _id: string };
};

export type DeleteReppinMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteReppinMutation = { __typename?: 'Mutation'; deleteReppin: boolean };

export type UpdateReppinMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: UpdateReppinInput;
}>;

export type UpdateReppinMutation = {
  __typename?: 'Mutation';
  updateReppin: { __typename?: 'Reppin'; _id: string };
};

export type UpdateSiteSettingsMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: UpdateSiteSettingInput;
}>;

export type UpdateSiteSettingsMutation = {
  __typename?: 'Mutation';
  updateSiteSetting: {
    __typename?: 'SiteSettings';
    _id: string;
    content: string;
    type: SiteSettingsType;
    updatedAt: any;
  };
};

export type CreateTechniqueMutationVariables = Exact<{
  input: CreateTechniqueInput;
}>;

export type CreateTechniqueMutation = {
  __typename?: 'Mutation';
  createTechnique: { __typename?: 'Technique'; _id: string };
};

export type DeleteTechniqueMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteTechniqueMutation = { __typename?: 'Mutation'; deleteTechnique: boolean };

export type UpdateTechniqueMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: UpdateTechniqueInput;
}>;

export type UpdateTechniqueMutation = {
  __typename?: 'Mutation';
  updateTechnique: { __typename?: 'Technique'; _id: string };
};

export type CreateUserMutationVariables = Exact<{
  input: CreateUserInput;
}>;

export type CreateUserMutation = {
  __typename?: 'Mutation';
  createUser: { __typename?: 'User'; _id: string };
};

export type DeleteUserMutationVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type DeleteUserMutation = { __typename?: 'Mutation'; deleteUser: boolean };

export type UpdateUserMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: UpdateUserInput;
}>;

export type UpdateUserMutation = {
  __typename?: 'Mutation';
  updateUser: { __typename?: 'User'; _id: string };
};

export type GetBattleVersesQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type GetBattleVersesQuery = {
  __typename?: 'Query';
  battle: {
    __typename?: 'Battle';
    _id: string;
    name: string;
    slug?: string | null;
    youtubeId?: string | null;
    verses?: Array<{
      __typename?: 'VerseLine';
      id: number;
      uid?: string | null;
      timestamp: number;
      roundNumber?: number | null;
      speaker: string;
      text: string;
    }> | null;
    verseGroups?: Array<{
      __typename?: 'VerseGroup';
      id: string;
      battleId?: string | null;
      roundNumber: number;
      speaker: string;
      startLineId: number;
      endLineId: number;
      startLineUid?: string | null;
      endLineUid?: string | null;
      label?: string | null;
      explanation?: string | null;
      techniques: Array<string>;
    }> | null;
    rhymeTags?: Array<{
      __typename?: 'LineRhymeTag';
      id: string;
      lineId: number;
      syllables: Array<{
        __typename?: 'RhymeSyllable';
        word: string;
        color: string;
        start: number;
        end: number;
      }>;
    }> | null;
    references?: Array<{
      __typename?: 'VerseReference';
      id: string;
      scope: VerseReferenceScope;
      kind: VerseReferenceKind;
      lineId?: number | null;
      lineUid?: string | null;
      verseGroupId?: string | null;
      start?: number | null;
      end?: number | null;
      targetLineId?: number | null;
      targetLineUid?: string | null;
      targetVerseGroupId?: string | null;
      targetEmceeId?: string | null;
      targetLeagueId?: string | null;
      targetBattleId?: string | null;
      targetEventId?: string | null;
      externalLabel?: string | null;
      externalUrl?: string | null;
    }> | null;
    emcees: Array<{ __typename?: 'Emcee'; _id: string; alias: string }>;
  };
};

export type GetBattlesQueryVariables = Exact<{
  filters?: InputMaybe<BattleFilterInput>;
}>;

export type GetBattlesQuery = {
  __typename?: 'Query';
  battles: {
    __typename?: 'BattleConnection';
    edges: Array<{
      __typename?: 'BattleEdge';
      node: {
        __typename?: 'Battle';
        _id: string;
        name: string;
        image?: string | null;
        promo: boolean;
        type: BattleType;
        youtubeVideoUrls: Array<string>;
        youtubeViews?: number | null;
        youtubeLikes?: number | null;
        isComplete: boolean;
        emcees: Array<{ __typename?: 'Emcee'; _id: string; alias: string }>;
        event: {
          __typename?: 'Event';
          _id: string;
          name: string;
          league?: { __typename?: 'League'; _id: string; name: string } | null;
        };
        winners?: Array<{ __typename?: 'Emcee'; _id: string; alias: string }> | null;
      };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      endCursor?: string | null;
      startCursor?: string | null;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalPages?: number | null;
      totalCount?: number | null;
    };
  };
};

export type GetVersesQueryVariables = Exact<{
  filters?: InputMaybe<BattleFilterInput>;
}>;

export type GetVersesQuery = {
  __typename?: 'Query';
  battles: {
    __typename?: 'BattleConnection';
    edges: Array<{
      __typename?: 'BattleEdge';
      node: {
        __typename?: 'Battle';
        _id: string;
        status: VerseStatus;
        verse?: string | null;
        verseIsComplete: boolean;
        name: string;
        slug?: string | null;
        updatedAt: any;
        promo: boolean;
        createdAt: any;
        emcees: Array<{ __typename?: 'Emcee'; _id: string; alias: string }>;
        updatedBy?: { __typename?: 'User'; _id: string; emailAddress: string } | null;
        judging?: Array<{
          __typename?: 'JudgingEntry';
          votedFor: Array<string>;
          content: string;
          judge: { __typename?: 'JudgeRef'; id: string; alias: string };
        }> | null;
        createdBy: { __typename?: 'User'; _id: string; emailAddress: string };
      };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      endCursor?: string | null;
      startCursor?: string | null;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalPages?: number | null;
      totalCount?: number | null;
    };
  };
};

export type GetContactsQueryVariables = Exact<{
  filters?: InputMaybe<ContactFilterInput>;
}>;

export type GetContactsQuery = {
  __typename?: 'Query';
  contacts: {
    __typename?: 'ContactConnection';
    edges: Array<{
      __typename?: 'ContactEdge';
      node: {
        __typename?: 'Contact';
        _id: string;
        emailAddress: string;
        concern: string;
        archived: boolean;
        firstName: string;
        lastName: string;
        createdAt: any;
        updatedAt: any;
        ipAddress?: string | null;
      };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      totalPages?: number | null;
      currentPage?: number | null;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalCount?: number | null;
    };
  };
};

export type GetContactByIdQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type GetContactByIdQuery = {
  __typename?: 'Query';
  contact: {
    __typename?: 'Contact';
    _id: string;
    emailAddress: string;
    concern: string;
    archived: boolean;
    firstName: string;
    lastName: string;
    createdAt: any;
    updatedAt: any;
  };
};

export type GetDevStatsQueryVariables = Exact<{ [key: string]: never }>;

export type GetDevStatsQuery = {
  __typename?: 'Query';
  devStats: {
    __typename?: 'DevStats';
    emcees: {
      __typename?: 'CollectionStats';
      imagesCount: { __typename?: 'ImageCount'; mongodb: number; s3: number; tally: boolean };
    };
    events: {
      __typename?: 'CollectionStats';
      imagesCount: { __typename?: 'ImageCount'; mongodb: number; s3: number; tally: boolean };
    };
    locations: {
      __typename?: 'CollectionStats';
      imagesCount: { __typename?: 'ImageCount'; mongodb: number; s3: number; tally: boolean };
    };
    users: {
      __typename?: 'CollectionStats';
      imagesCount: { __typename?: 'ImageCount'; mongodb: number; s3: number; tally: boolean };
    };
    leagues: {
      __typename?: 'CollectionStats';
      imagesCount: { __typename?: 'ImageCount'; mongodb: number; s3: number; tally: boolean };
    };
    battles: {
      __typename?: 'CollectionStats';
      imagesCount: { __typename?: 'ImageCount'; mongodb: number; s3: number; tally: boolean };
    };
  };
};

export type GetEmceesQueryVariables = Exact<{
  filters?: InputMaybe<EmceeFilterInput>;
}>;

export type GetEmceesQuery = {
  __typename?: 'Query';
  emcees: {
    __typename?: 'EmceeConnection';
    edges: Array<{
      __typename?: 'EmceeEdge';
      node: {
        __typename?: 'Emcee';
        _id: string;
        accolades: Array<string>;
        alias: string;
        firstName?: string | null;
        image?: string | null;
        lastName?: string | null;
        longDescription?: string | null;
        shortDescription?: string | null;
        otherAliases?: Array<string> | null;
        imageSource?: string | null;
        wins: number;
        losses: number;
        winRate: number;
        createdAt: any;
        facebook?: string | null;
        instagram?: string | null;
        spotify?: string | null;
        twitter?: string | null;
        youtube?: string | null;
        isComplete: boolean;
      };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      totalCount?: number | null;
      totalPages?: number | null;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
};

export type GetEmceesByIdQueryVariables = Exact<{
  ids: Array<Scalars['String']['input']> | Scalars['String']['input'];
}>;

export type GetEmceesByIdQuery = {
  __typename?: 'Query';
  getEmceesById: Array<{ __typename?: 'Emcee'; alias: string; _id: string }>;
};

export type GetEventsQueryVariables = Exact<{
  filters?: InputMaybe<EventFilterInput>;
}>;

export type GetEventsQuery = {
  __typename?: 'Query';
  events: {
    __typename?: 'EventConnection';
    edges: Array<{
      __typename?: 'EventEdge';
      node: {
        __typename?: 'Event';
        _id: string;
        image?: string | null;
        imageSource?: string | null;
        name: string;
        date: any;
        isComplete: boolean;
        league?: { __typename?: 'League'; name: string; _id: string } | null;
        location?: { __typename?: 'Location'; name: string; _id: string } | null;
      };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalPages?: number | null;
      totalCount?: number | null;
    };
  };
};

export type GetFeaturedBattlesQueryVariables = Exact<{ [key: string]: never }>;

export type GetFeaturedBattlesQuery = {
  __typename?: 'Query';
  featuredBattles: Array<{
    __typename?: 'FeaturedBattle';
    _id: string;
    monthYear: string;
    createdAt: any;
    updatedAt: any;
    battle: {
      __typename?: 'Battle';
      _id: string;
      name: string;
      slug?: string | null;
      event: {
        __typename?: 'Event';
        _id: string;
        name: string;
        league?: { __typename?: 'League'; _id: string; name: string } | null;
      };
    };
  }>;
};

export type GetFeedbacksQueryVariables = Exact<{
  filters?: InputMaybe<FeedbackFilterInput>;
}>;

export type GetFeedbacksQuery = {
  __typename?: 'Query';
  feedbacks: {
    __typename?: 'FeedbackConnection';
    edges: Array<{
      __typename?: 'FeedbackEdge';
      node: {
        __typename?: 'Feedback';
        _id: string;
        content: string;
        page: FeedbackPage;
        pageId: string;
        slug?: string | null;
        field?: FeedbackField | null;
        ipAddress: string;
        createdAt: any;
        updatedAt: any;
        status: FeedbackStatus;
        createdBy?: {
          __typename?: 'User';
          firstName: string;
          lastName: string;
          _id: string;
        } | null;
      };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      totalPages?: number | null;
      currentPage?: number | null;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalCount?: number | null;
    };
  };
};

export type GetBattleByIdQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type GetBattleByIdQuery = {
  __typename?: 'Query';
  battle: { __typename?: 'Battle'; verse?: string | null; _id: string; name: string };
};

export type GetEmceeByIdQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type GetEmceeByIdQuery = {
  __typename?: 'Query';
  getEmceeById: {
    __typename?: 'EmceeDetails';
    longDescription?: string | null;
    shortDescription?: string | null;
    hometown?: Array<{
      __typename?: 'Hometown';
      city?: string | null;
      province: string;
      region: string;
    }> | null;
  };
};

export type GetLeagueByIdQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type GetLeagueByIdQuery = {
  __typename?: 'Query';
  league: { __typename?: 'League'; _id: string; name: string; about?: string | null };
};

export type GetLocationByIdQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type GetLocationByIdQuery = {
  __typename?: 'Query';
  location: {
    __typename?: 'Location';
    _id: string;
    name: string;
    address: string;
    phone?: string | null;
    email?: string | null;
  };
};

export type GetFoundersQueryVariables = Exact<{
  filters?: InputMaybe<FounderFilterInput>;
}>;

export type GetFoundersQuery = {
  __typename?: 'Query';
  founders: {
    __typename?: 'FounderConnection';
    edges: Array<{
      __typename?: 'FounderEdge';
      node: {
        __typename?: 'Founder';
        _id: string;
        alias: string;
        firstName?: string | null;
        lastName?: string | null;
        slug?: string | null;
        image?: string | null;
        twitter?: string | null;
        facebook?: string | null;
        website?: string | null;
        instagram?: string | null;
      };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      totalPages?: number | null;
      currentPage?: number | null;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalCount?: number | null;
    };
  };
};

export type GetJudgesByIdQueryVariables = Exact<{
  ids: Array<Scalars['String']['input']> | Scalars['String']['input'];
}>;

export type GetJudgesByIdQuery = {
  __typename?: 'Query';
  getJudgesById: Array<{ __typename?: 'Judge'; name: string; _id: string }>;
};

export type GetJudgesQueryVariables = Exact<{
  filters?: InputMaybe<JudgeFilterInput>;
}>;

export type GetJudgesQuery = {
  __typename?: 'Query';
  judges: {
    __typename?: 'JudgeConnection';
    edges: Array<{
      __typename?: 'JudgeEdge';
      node: { __typename?: 'Judge'; _id: string; name: string };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      endCursor?: string | null;
      startCursor?: string | null;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalPages?: number | null;
      totalCount?: number | null;
    };
  };
};

export type GetLeaguesQueryVariables = Exact<{
  filters?: InputMaybe<LeagueFilterInput>;
}>;

export type GetLeaguesQuery = {
  __typename?: 'Query';
  leagues: {
    __typename?: 'LeagueConnection';
    edges: Array<{
      __typename?: 'LeagueEdge';
      node: {
        __typename?: 'League';
        name: string;
        _id: string;
        image?: string | null;
        facebook?: string | null;
        instagram?: string | null;
        website?: string | null;
        twitter?: string | null;
        imageSource?: string | null;
        about?: string | null;
        isComplete: boolean;
        founder?: Array<{ __typename?: 'Founder'; _id: string; alias: string }> | null;
      };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalPages?: number | null;
      totalCount?: number | null;
    };
  };
};

export type GetLocationsQueryVariables = Exact<{
  filters?: InputMaybe<LocationFilterInput>;
}>;

export type GetLocationsQuery = {
  __typename?: 'Query';
  locations: {
    __typename?: 'LocationConnection';
    edges: Array<{
      __typename?: 'LocationEdge';
      node: {
        __typename?: 'Location';
        name: string;
        _id: string;
        address: string;
        email?: string | null;
        phone?: string | null;
        googleEmbedUrl?: string | null;
        createdAt: any;
        updatedAt: any;
        region: string;
        province: string;
        image?: string | null;
        imageSource?: string | null;
        isComplete: boolean;
        createdBy: { __typename?: 'User'; emailAddress: string; username: string };
        updatedBy?: { __typename?: 'User'; emailAddress: string; username: string } | null;
      };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      endCursor?: string | null;
      startCursor?: string | null;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalPages?: number | null;
      totalCount?: number | null;
    };
  };
};

export type GetAllProvincesQueryVariables = Exact<{ [key: string]: never }>;

export type GetAllProvincesQuery = {
  __typename?: 'Query';
  provinces: Array<{ __typename?: 'Province'; name: string; region: string; id: string }>;
};

export type GetReppinsQueryVariables = Exact<{
  filters?: InputMaybe<ReppinFilterInput>;
}>;

export type GetReppinsQuery = {
  __typename?: 'Query';
  reppins: {
    __typename?: 'ReppinConnection';
    edges: Array<{
      __typename?: 'ReppinEdge';
      node: { __typename?: 'Reppin'; name: string; _id: string; imageSource?: string | null };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalPages?: number | null;
      totalCount?: number | null;
    };
  };
};

export type GetAllSiteSettingsQueryVariables = Exact<{ [key: string]: never }>;

export type GetAllSiteSettingsQuery = {
  __typename?: 'Query';
  siteSettings: Array<{
    __typename?: 'SiteSettings';
    _id: string;
    content: string;
    type: SiteSettingsType;
    createdAt: any;
    updatedAt: any;
  }>;
};

export type GetTechniquesQueryVariables = Exact<{
  filters?: InputMaybe<TechniqueFilterInput>;
}>;

export type GetTechniquesQuery = {
  __typename?: 'Query';
  techniques: {
    __typename?: 'TechniqueConnection';
    edges: Array<{
      __typename?: 'TechniqueEdge';
      node: { __typename?: 'Technique'; name: string; _id: string };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalPages?: number | null;
      totalCount?: number | null;
    };
  };
};

export type GetAllUsersQueryVariables = Exact<{
  filterInput?: InputMaybe<FilterInput>;
}>;

export type GetAllUsersQuery = {
  __typename?: 'Query';
  users: {
    __typename?: 'UserConnection';
    edges: Array<{
      __typename?: 'UserEdge';
      node: {
        __typename?: 'User';
        _id: string;
        username: string;
        lastName: string;
        firstName: string;
        image?: string | null;
        role: string;
        emailAddress: string;
      };
    }>;
    pageInfo: {
      __typename?: 'PageInfo';
      endCursor?: string | null;
      startCursor?: string | null;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      totalPages?: number | null;
      totalCount?: number | null;
    };
  };
};

export type GetUserRoleQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type GetUserRoleQuery = {
  __typename?: 'Query';
  getUserRole: { __typename?: 'UserRoleResponse'; role: string };
};

export type SearchVerseGroupsQueryVariables = Exact<{
  query?: InputMaybe<Scalars['String']['input']>;
  battleId?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;

export type SearchVerseGroupsQuery = {
  __typename?: 'Query';
  searchVerseGroups: Array<{
    __typename?: 'VerseGroup';
    id: string;
    battleId?: string | null;
    battleName?: string | null;
    roundNumber: number;
    speaker: string;
    startLineId: number;
    endLineId: number;
    startLineUid?: string | null;
    endLineUid?: string | null;
    label?: string | null;
    explanation?: string | null;
    techniques: Array<string>;
  }>;
};

export const LoginUserDocument = `
    mutation loginUser($input: LoginUserInput!) {
  loginUser(input: $input) {
    token
  }
}
    `;

export const useLoginUserMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<LoginUserMutation, TError, LoginUserMutationVariables, TContext>
) => {
  return useMutation<LoginUserMutation, TError, LoginUserMutationVariables, TContext>({
    mutationKey: ['loginUser'],
    mutationFn: (variables?: LoginUserMutationVariables) =>
      fetchGraphQL<LoginUserMutation, LoginUserMutationVariables>(LoginUserDocument, variables)(),
    ...options,
  });
};

useLoginUserMutation.getKey = () => ['loginUser'];

export const CreateBattleDocument = `
    mutation createBattle($input: CreateBattleInput!) {
  createBattle(input: $input) {
    _id
  }
}
    `;

export const useCreateBattleMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    CreateBattleMutation,
    TError,
    CreateBattleMutationVariables,
    TContext
  >
) => {
  return useMutation<CreateBattleMutation, TError, CreateBattleMutationVariables, TContext>({
    mutationKey: ['createBattle'],
    mutationFn: (variables?: CreateBattleMutationVariables) =>
      fetchGraphQL<CreateBattleMutation, CreateBattleMutationVariables>(
        CreateBattleDocument,
        variables
      )(),
    ...options,
  });
};

useCreateBattleMutation.getKey = () => ['createBattle'];

export const DeleteBattleDocument = `
    mutation deleteBattle($id: String!) {
  deleteBattle(id: $id)
}
    `;

export const useDeleteBattleMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    DeleteBattleMutation,
    TError,
    DeleteBattleMutationVariables,
    TContext
  >
) => {
  return useMutation<DeleteBattleMutation, TError, DeleteBattleMutationVariables, TContext>({
    mutationKey: ['deleteBattle'],
    mutationFn: (variables?: DeleteBattleMutationVariables) =>
      fetchGraphQL<DeleteBattleMutation, DeleteBattleMutationVariables>(
        DeleteBattleDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteBattleMutation.getKey = () => ['deleteBattle'];

export const UpdateBattleDocument = `
    mutation updateBattle($id: String!, $input: UpdateBattleInput!) {
  updateBattle(id: $id, input: $input) {
    _id
  }
}
    `;

export const useUpdateBattleMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateBattleMutation,
    TError,
    UpdateBattleMutationVariables,
    TContext
  >
) => {
  return useMutation<UpdateBattleMutation, TError, UpdateBattleMutationVariables, TContext>({
    mutationKey: ['updateBattle'],
    mutationFn: (variables?: UpdateBattleMutationVariables) =>
      fetchGraphQL<UpdateBattleMutation, UpdateBattleMutationVariables>(
        UpdateBattleDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateBattleMutation.getKey = () => ['updateBattle'];

export const UpdateBattleStatusDocument = `
    mutation updateBattleStatus($id: String!, $status: VerseStatus!) {
  updateBattleStatus(id: $id, status: $status)
}
    `;

export const useUpdateBattleStatusMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateBattleStatusMutation,
    TError,
    UpdateBattleStatusMutationVariables,
    TContext
  >
) => {
  return useMutation<
    UpdateBattleStatusMutation,
    TError,
    UpdateBattleStatusMutationVariables,
    TContext
  >({
    mutationKey: ['updateBattleStatus'],
    mutationFn: (variables?: UpdateBattleStatusMutationVariables) =>
      fetchGraphQL<UpdateBattleStatusMutation, UpdateBattleStatusMutationVariables>(
        UpdateBattleStatusDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateBattleStatusMutation.getKey = () => ['updateBattleStatus'];

export const UpdateBattleVerseDocument = `
    mutation updateBattleVerse($id: String!, $verse: String!, $updatedBy: String) {
  updateBattleVerse(id: $id, verse: $verse, updatedBy: $updatedBy)
}
    `;

export const useUpdateBattleVerseMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateBattleVerseMutation,
    TError,
    UpdateBattleVerseMutationVariables,
    TContext
  >
) => {
  return useMutation<
    UpdateBattleVerseMutation,
    TError,
    UpdateBattleVerseMutationVariables,
    TContext
  >({
    mutationKey: ['updateBattleVerse'],
    mutationFn: (variables?: UpdateBattleVerseMutationVariables) =>
      fetchGraphQL<UpdateBattleVerseMutation, UpdateBattleVerseMutationVariables>(
        UpdateBattleVerseDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateBattleVerseMutation.getKey = () => ['updateBattleVerse'];

export const UpdateBattleVersesDocument = `
    mutation updateBattleVerses($id: String!, $verses: [VerseLineInput!]!, $verseGroups: [VerseGroupInput!], $rhymeTags: [LineRhymeTagInput!], $references: [VerseReferenceInput!]) {
  updateBattleVerses(
    id: $id
    verses: $verses
    verseGroups: $verseGroups
    rhymeTags: $rhymeTags
    references: $references
  )
}
    `;

export const useUpdateBattleVersesMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateBattleVersesMutation,
    TError,
    UpdateBattleVersesMutationVariables,
    TContext
  >
) => {
  return useMutation<
    UpdateBattleVersesMutation,
    TError,
    UpdateBattleVersesMutationVariables,
    TContext
  >({
    mutationKey: ['updateBattleVerses'],
    mutationFn: (variables?: UpdateBattleVersesMutationVariables) =>
      fetchGraphQL<UpdateBattleVersesMutation, UpdateBattleVersesMutationVariables>(
        UpdateBattleVersesDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateBattleVersesMutation.getKey = () => ['updateBattleVerses'];

export const GenerateBattleVerseDocument = `
    mutation generateBattleVerse($id: String!) {
  generateVerse(id: $id)
}
    `;

export const useGenerateBattleVerseMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    GenerateBattleVerseMutation,
    TError,
    GenerateBattleVerseMutationVariables,
    TContext
  >
) => {
  return useMutation<
    GenerateBattleVerseMutation,
    TError,
    GenerateBattleVerseMutationVariables,
    TContext
  >({
    mutationKey: ['generateBattleVerse'],
    mutationFn: (variables?: GenerateBattleVerseMutationVariables) =>
      fetchGraphQL<GenerateBattleVerseMutation, GenerateBattleVerseMutationVariables>(
        GenerateBattleVerseDocument,
        variables
      )(),
    ...options,
  });
};

useGenerateBattleVerseMutation.getKey = () => ['generateBattleVerse'];

export const UpdateBattleJudgesDocument = `
    mutation updateBattleJudges($input: UpdateBattleJudgesInput!) {
  updateBattleJudges(input: $input)
}
    `;

export const useUpdateBattleJudgesMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateBattleJudgesMutation,
    TError,
    UpdateBattleJudgesMutationVariables,
    TContext
  >
) => {
  return useMutation<
    UpdateBattleJudgesMutation,
    TError,
    UpdateBattleJudgesMutationVariables,
    TContext
  >({
    mutationKey: ['updateBattleJudges'],
    mutationFn: (variables?: UpdateBattleJudgesMutationVariables) =>
      fetchGraphQL<UpdateBattleJudgesMutation, UpdateBattleJudgesMutationVariables>(
        UpdateBattleJudgesDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateBattleJudgesMutation.getKey = () => ['updateBattleJudges'];

export const ArchiveContactDocument = `
    mutation archiveContact($id: String!) {
  archiveContact(id: $id) {
    _id
    archived
  }
}
    `;

export const useArchiveContactMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    ArchiveContactMutation,
    TError,
    ArchiveContactMutationVariables,
    TContext
  >
) => {
  return useMutation<ArchiveContactMutation, TError, ArchiveContactMutationVariables, TContext>({
    mutationKey: ['archiveContact'],
    mutationFn: (variables?: ArchiveContactMutationVariables) =>
      fetchGraphQL<ArchiveContactMutation, ArchiveContactMutationVariables>(
        ArchiveContactDocument,
        variables
      )(),
    ...options,
  });
};

useArchiveContactMutation.getKey = () => ['archiveContact'];

export const DeleteContactDocument = `
    mutation deleteContact($id: String!) {
  deleteContact(id: $id)
}
    `;

export const useDeleteContactMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    DeleteContactMutation,
    TError,
    DeleteContactMutationVariables,
    TContext
  >
) => {
  return useMutation<DeleteContactMutation, TError, DeleteContactMutationVariables, TContext>({
    mutationKey: ['deleteContact'],
    mutationFn: (variables?: DeleteContactMutationVariables) =>
      fetchGraphQL<DeleteContactMutation, DeleteContactMutationVariables>(
        DeleteContactDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteContactMutation.getKey = () => ['deleteContact'];

export const CreateEmceeDocument = `
    mutation createEmcee($input: CreateEmceeInput!) {
  createEmcee(input: $input) {
    _id
  }
}
    `;

export const useCreateEmceeMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<CreateEmceeMutation, TError, CreateEmceeMutationVariables, TContext>
) => {
  return useMutation<CreateEmceeMutation, TError, CreateEmceeMutationVariables, TContext>({
    mutationKey: ['createEmcee'],
    mutationFn: (variables?: CreateEmceeMutationVariables) =>
      fetchGraphQL<CreateEmceeMutation, CreateEmceeMutationVariables>(
        CreateEmceeDocument,
        variables
      )(),
    ...options,
  });
};

useCreateEmceeMutation.getKey = () => ['createEmcee'];

export const DeleteEmceeDocument = `
    mutation deleteEmcee($id: String!) {
  deleteEmcee(id: $id)
}
    `;

export const useDeleteEmceeMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<DeleteEmceeMutation, TError, DeleteEmceeMutationVariables, TContext>
) => {
  return useMutation<DeleteEmceeMutation, TError, DeleteEmceeMutationVariables, TContext>({
    mutationKey: ['deleteEmcee'],
    mutationFn: (variables?: DeleteEmceeMutationVariables) =>
      fetchGraphQL<DeleteEmceeMutation, DeleteEmceeMutationVariables>(
        DeleteEmceeDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteEmceeMutation.getKey = () => ['deleteEmcee'];

export const UpdateEmceeDocument = `
    mutation updateEmcee($id: String!, $input: UpdateEmceeInput!) {
  updateEmcee(id: $id, input: $input) {
    _id
  }
}
    `;

export const useUpdateEmceeMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<UpdateEmceeMutation, TError, UpdateEmceeMutationVariables, TContext>
) => {
  return useMutation<UpdateEmceeMutation, TError, UpdateEmceeMutationVariables, TContext>({
    mutationKey: ['updateEmcee'],
    mutationFn: (variables?: UpdateEmceeMutationVariables) =>
      fetchGraphQL<UpdateEmceeMutation, UpdateEmceeMutationVariables>(
        UpdateEmceeDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateEmceeMutation.getKey = () => ['updateEmcee'];

export const CreateEventDocument = `
    mutation createEvent($input: CreateEventInput!) {
  createEvent(input: $input) {
    _id
  }
}
    `;

export const useCreateEventMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<CreateEventMutation, TError, CreateEventMutationVariables, TContext>
) => {
  return useMutation<CreateEventMutation, TError, CreateEventMutationVariables, TContext>({
    mutationKey: ['createEvent'],
    mutationFn: (variables?: CreateEventMutationVariables) =>
      fetchGraphQL<CreateEventMutation, CreateEventMutationVariables>(
        CreateEventDocument,
        variables
      )(),
    ...options,
  });
};

useCreateEventMutation.getKey = () => ['createEvent'];

export const DeleteEventDocument = `
    mutation deleteEvent($id: String!) {
  deleteEvent(id: $id)
}
    `;

export const useDeleteEventMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<DeleteEventMutation, TError, DeleteEventMutationVariables, TContext>
) => {
  return useMutation<DeleteEventMutation, TError, DeleteEventMutationVariables, TContext>({
    mutationKey: ['deleteEvent'],
    mutationFn: (variables?: DeleteEventMutationVariables) =>
      fetchGraphQL<DeleteEventMutation, DeleteEventMutationVariables>(
        DeleteEventDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteEventMutation.getKey = () => ['deleteEvent'];

export const UpdateEventDocument = `
    mutation updateEvent($input: UpdateEventInput!, $id: String!) {
  updateEvent(input: $input, id: $id) {
    _id
  }
}
    `;

export const useUpdateEventMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<UpdateEventMutation, TError, UpdateEventMutationVariables, TContext>
) => {
  return useMutation<UpdateEventMutation, TError, UpdateEventMutationVariables, TContext>({
    mutationKey: ['updateEvent'],
    mutationFn: (variables?: UpdateEventMutationVariables) =>
      fetchGraphQL<UpdateEventMutation, UpdateEventMutationVariables>(
        UpdateEventDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateEventMutation.getKey = () => ['updateEvent'];

export const SetFeaturedBattleDocument = `
    mutation setFeaturedBattle($input: SetFeaturedBattleInput!) {
  setFeaturedBattle(input: $input) {
    _id
    monthYear
    battle {
      _id
      name
    }
  }
}
    `;

export const useSetFeaturedBattleMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    SetFeaturedBattleMutation,
    TError,
    SetFeaturedBattleMutationVariables,
    TContext
  >
) => {
  return useMutation<
    SetFeaturedBattleMutation,
    TError,
    SetFeaturedBattleMutationVariables,
    TContext
  >({
    mutationKey: ['setFeaturedBattle'],
    mutationFn: (variables?: SetFeaturedBattleMutationVariables) =>
      fetchGraphQL<SetFeaturedBattleMutation, SetFeaturedBattleMutationVariables>(
        SetFeaturedBattleDocument,
        variables
      )(),
    ...options,
  });
};

useSetFeaturedBattleMutation.getKey = () => ['setFeaturedBattle'];

export const DeleteFeaturedBattleDocument = `
    mutation deleteFeaturedBattle($id: String!) {
  deleteFeaturedBattle(id: $id)
}
    `;

export const useDeleteFeaturedBattleMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    DeleteFeaturedBattleMutation,
    TError,
    DeleteFeaturedBattleMutationVariables,
    TContext
  >
) => {
  return useMutation<
    DeleteFeaturedBattleMutation,
    TError,
    DeleteFeaturedBattleMutationVariables,
    TContext
  >({
    mutationKey: ['deleteFeaturedBattle'],
    mutationFn: (variables?: DeleteFeaturedBattleMutationVariables) =>
      fetchGraphQL<DeleteFeaturedBattleMutation, DeleteFeaturedBattleMutationVariables>(
        DeleteFeaturedBattleDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteFeaturedBattleMutation.getKey = () => ['deleteFeaturedBattle'];

export const DeleteFeedbackDocument = `
    mutation deleteFeedback($id: String!) {
  deleteFeedback(id: $id)
}
    `;

export const useDeleteFeedbackMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    DeleteFeedbackMutation,
    TError,
    DeleteFeedbackMutationVariables,
    TContext
  >
) => {
  return useMutation<DeleteFeedbackMutation, TError, DeleteFeedbackMutationVariables, TContext>({
    mutationKey: ['deleteFeedback'],
    mutationFn: (variables?: DeleteFeedbackMutationVariables) =>
      fetchGraphQL<DeleteFeedbackMutation, DeleteFeedbackMutationVariables>(
        DeleteFeedbackDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteFeedbackMutation.getKey = () => ['deleteFeedback'];

export const UpdateFeedbackStatusDocument = `
    mutation updateFeedbackStatus($id: String!, $status: FeedbackStatus!) {
  updateFeedbackStatus(id: $id, status: $status) {
    _id
  }
}
    `;

export const useUpdateFeedbackStatusMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateFeedbackStatusMutation,
    TError,
    UpdateFeedbackStatusMutationVariables,
    TContext
  >
) => {
  return useMutation<
    UpdateFeedbackStatusMutation,
    TError,
    UpdateFeedbackStatusMutationVariables,
    TContext
  >({
    mutationKey: ['updateFeedbackStatus'],
    mutationFn: (variables?: UpdateFeedbackStatusMutationVariables) =>
      fetchGraphQL<UpdateFeedbackStatusMutation, UpdateFeedbackStatusMutationVariables>(
        UpdateFeedbackStatusDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateFeedbackStatusMutation.getKey = () => ['updateFeedbackStatus'];

export const CreateFounderDocument = `
    mutation createFounder($input: CreateFounderInput!) {
  createFounder(input: $input) {
    _id
  }
}
    `;

export const useCreateFounderMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    CreateFounderMutation,
    TError,
    CreateFounderMutationVariables,
    TContext
  >
) => {
  return useMutation<CreateFounderMutation, TError, CreateFounderMutationVariables, TContext>({
    mutationKey: ['createFounder'],
    mutationFn: (variables?: CreateFounderMutationVariables) =>
      fetchGraphQL<CreateFounderMutation, CreateFounderMutationVariables>(
        CreateFounderDocument,
        variables
      )(),
    ...options,
  });
};

useCreateFounderMutation.getKey = () => ['createFounder'];

export const DeleteFounderDocument = `
    mutation deleteFounder($id: String!) {
  deleteFounder(id: $id)
}
    `;

export const useDeleteFounderMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    DeleteFounderMutation,
    TError,
    DeleteFounderMutationVariables,
    TContext
  >
) => {
  return useMutation<DeleteFounderMutation, TError, DeleteFounderMutationVariables, TContext>({
    mutationKey: ['deleteFounder'],
    mutationFn: (variables?: DeleteFounderMutationVariables) =>
      fetchGraphQL<DeleteFounderMutation, DeleteFounderMutationVariables>(
        DeleteFounderDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteFounderMutation.getKey = () => ['deleteFounder'];

export const UpdateFounderDocument = `
    mutation updateFounder($id: String!, $input: UpdateFounderInput!) {
  updateFounder(id: $id, input: $input) {
    _id
  }
}
    `;

export const useUpdateFounderMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateFounderMutation,
    TError,
    UpdateFounderMutationVariables,
    TContext
  >
) => {
  return useMutation<UpdateFounderMutation, TError, UpdateFounderMutationVariables, TContext>({
    mutationKey: ['updateFounder'],
    mutationFn: (variables?: UpdateFounderMutationVariables) =>
      fetchGraphQL<UpdateFounderMutation, UpdateFounderMutationVariables>(
        UpdateFounderDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateFounderMutation.getKey = () => ['updateFounder'];

export const CreateLeagueDocument = `
    mutation createLeague($input: CreateLeagueInput!) {
  createLeague(input: $input) {
    _id
  }
}
    `;

export const useCreateLeagueMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    CreateLeagueMutation,
    TError,
    CreateLeagueMutationVariables,
    TContext
  >
) => {
  return useMutation<CreateLeagueMutation, TError, CreateLeagueMutationVariables, TContext>({
    mutationKey: ['createLeague'],
    mutationFn: (variables?: CreateLeagueMutationVariables) =>
      fetchGraphQL<CreateLeagueMutation, CreateLeagueMutationVariables>(
        CreateLeagueDocument,
        variables
      )(),
    ...options,
  });
};

useCreateLeagueMutation.getKey = () => ['createLeague'];

export const DeleteLeagueDocument = `
    mutation deleteLeague($id: String!) {
  deleteLeague(id: $id)
}
    `;

export const useDeleteLeagueMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    DeleteLeagueMutation,
    TError,
    DeleteLeagueMutationVariables,
    TContext
  >
) => {
  return useMutation<DeleteLeagueMutation, TError, DeleteLeagueMutationVariables, TContext>({
    mutationKey: ['deleteLeague'],
    mutationFn: (variables?: DeleteLeagueMutationVariables) =>
      fetchGraphQL<DeleteLeagueMutation, DeleteLeagueMutationVariables>(
        DeleteLeagueDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteLeagueMutation.getKey = () => ['deleteLeague'];

export const UpdateLeagueDocument = `
    mutation updateLeague($id: String!, $input: UpdateLeagueInput!) {
  updateLeague(id: $id, input: $input) {
    _id
  }
}
    `;

export const useUpdateLeagueMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateLeagueMutation,
    TError,
    UpdateLeagueMutationVariables,
    TContext
  >
) => {
  return useMutation<UpdateLeagueMutation, TError, UpdateLeagueMutationVariables, TContext>({
    mutationKey: ['updateLeague'],
    mutationFn: (variables?: UpdateLeagueMutationVariables) =>
      fetchGraphQL<UpdateLeagueMutation, UpdateLeagueMutationVariables>(
        UpdateLeagueDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateLeagueMutation.getKey = () => ['updateLeague'];

export const CreateLocationDocument = `
    mutation createLocation($input: CreateLocationInput!) {
  createLocation(input: $input) {
    _id
  }
}
    `;

export const useCreateLocationMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    CreateLocationMutation,
    TError,
    CreateLocationMutationVariables,
    TContext
  >
) => {
  return useMutation<CreateLocationMutation, TError, CreateLocationMutationVariables, TContext>({
    mutationKey: ['createLocation'],
    mutationFn: (variables?: CreateLocationMutationVariables) =>
      fetchGraphQL<CreateLocationMutation, CreateLocationMutationVariables>(
        CreateLocationDocument,
        variables
      )(),
    ...options,
  });
};

useCreateLocationMutation.getKey = () => ['createLocation'];

export const DeleteLocationDocument = `
    mutation deleteLocation($id: String!) {
  deleteLocation(id: $id)
}
    `;

export const useDeleteLocationMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    DeleteLocationMutation,
    TError,
    DeleteLocationMutationVariables,
    TContext
  >
) => {
  return useMutation<DeleteLocationMutation, TError, DeleteLocationMutationVariables, TContext>({
    mutationKey: ['deleteLocation'],
    mutationFn: (variables?: DeleteLocationMutationVariables) =>
      fetchGraphQL<DeleteLocationMutation, DeleteLocationMutationVariables>(
        DeleteLocationDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteLocationMutation.getKey = () => ['deleteLocation'];

export const UpdateLocationDocument = `
    mutation updateLocation($input: UpdateLocationInput!, $id: String!) {
  updateLocation(input: $input, id: $id) {
    _id
  }
}
    `;

export const useUpdateLocationMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateLocationMutation,
    TError,
    UpdateLocationMutationVariables,
    TContext
  >
) => {
  return useMutation<UpdateLocationMutation, TError, UpdateLocationMutationVariables, TContext>({
    mutationKey: ['updateLocation'],
    mutationFn: (variables?: UpdateLocationMutationVariables) =>
      fetchGraphQL<UpdateLocationMutation, UpdateLocationMutationVariables>(
        UpdateLocationDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateLocationMutation.getKey = () => ['updateLocation'];

export const CreateReppinDocument = `
    mutation createReppin($input: CreateReppinInput!) {
  createReppin(input: $input) {
    _id
  }
}
    `;

export const useCreateReppinMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    CreateReppinMutation,
    TError,
    CreateReppinMutationVariables,
    TContext
  >
) => {
  return useMutation<CreateReppinMutation, TError, CreateReppinMutationVariables, TContext>({
    mutationKey: ['createReppin'],
    mutationFn: (variables?: CreateReppinMutationVariables) =>
      fetchGraphQL<CreateReppinMutation, CreateReppinMutationVariables>(
        CreateReppinDocument,
        variables
      )(),
    ...options,
  });
};

useCreateReppinMutation.getKey = () => ['createReppin'];

export const DeleteReppinDocument = `
    mutation deleteReppin($id: String!) {
  deleteReppin(id: $id)
}
    `;

export const useDeleteReppinMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    DeleteReppinMutation,
    TError,
    DeleteReppinMutationVariables,
    TContext
  >
) => {
  return useMutation<DeleteReppinMutation, TError, DeleteReppinMutationVariables, TContext>({
    mutationKey: ['deleteReppin'],
    mutationFn: (variables?: DeleteReppinMutationVariables) =>
      fetchGraphQL<DeleteReppinMutation, DeleteReppinMutationVariables>(
        DeleteReppinDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteReppinMutation.getKey = () => ['deleteReppin'];

export const UpdateReppinDocument = `
    mutation updateReppin($id: String!, $input: UpdateReppinInput!) {
  updateReppin(id: $id, input: $input) {
    _id
  }
}
    `;

export const useUpdateReppinMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateReppinMutation,
    TError,
    UpdateReppinMutationVariables,
    TContext
  >
) => {
  return useMutation<UpdateReppinMutation, TError, UpdateReppinMutationVariables, TContext>({
    mutationKey: ['updateReppin'],
    mutationFn: (variables?: UpdateReppinMutationVariables) =>
      fetchGraphQL<UpdateReppinMutation, UpdateReppinMutationVariables>(
        UpdateReppinDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateReppinMutation.getKey = () => ['updateReppin'];

export const UpdateSiteSettingsDocument = `
    mutation UpdateSiteSettings($id: String!, $input: UpdateSiteSettingInput!) {
  updateSiteSetting(id: $id, input: $input) {
    _id
    content
    type
    updatedAt
  }
}
    `;

export const useUpdateSiteSettingsMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateSiteSettingsMutation,
    TError,
    UpdateSiteSettingsMutationVariables,
    TContext
  >
) => {
  return useMutation<
    UpdateSiteSettingsMutation,
    TError,
    UpdateSiteSettingsMutationVariables,
    TContext
  >({
    mutationKey: ['UpdateSiteSettings'],
    mutationFn: (variables?: UpdateSiteSettingsMutationVariables) =>
      fetchGraphQL<UpdateSiteSettingsMutation, UpdateSiteSettingsMutationVariables>(
        UpdateSiteSettingsDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateSiteSettingsMutation.getKey = () => ['UpdateSiteSettings'];

export const CreateTechniqueDocument = `
    mutation createTechnique($input: CreateTechniqueInput!) {
  createTechnique(input: $input) {
    _id
  }
}
    `;

export const useCreateTechniqueMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    CreateTechniqueMutation,
    TError,
    CreateTechniqueMutationVariables,
    TContext
  >
) => {
  return useMutation<CreateTechniqueMutation, TError, CreateTechniqueMutationVariables, TContext>({
    mutationKey: ['createTechnique'],
    mutationFn: (variables?: CreateTechniqueMutationVariables) =>
      fetchGraphQL<CreateTechniqueMutation, CreateTechniqueMutationVariables>(
        CreateTechniqueDocument,
        variables
      )(),
    ...options,
  });
};

useCreateTechniqueMutation.getKey = () => ['createTechnique'];

export const DeleteTechniqueDocument = `
    mutation deleteTechnique($id: String!) {
  deleteTechnique(id: $id)
}
    `;

export const useDeleteTechniqueMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    DeleteTechniqueMutation,
    TError,
    DeleteTechniqueMutationVariables,
    TContext
  >
) => {
  return useMutation<DeleteTechniqueMutation, TError, DeleteTechniqueMutationVariables, TContext>({
    mutationKey: ['deleteTechnique'],
    mutationFn: (variables?: DeleteTechniqueMutationVariables) =>
      fetchGraphQL<DeleteTechniqueMutation, DeleteTechniqueMutationVariables>(
        DeleteTechniqueDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteTechniqueMutation.getKey = () => ['deleteTechnique'];

export const UpdateTechniqueDocument = `
    mutation updateTechnique($id: String!, $input: UpdateTechniqueInput!) {
  updateTechnique(id: $id, input: $input) {
    _id
  }
}
    `;

export const useUpdateTechniqueMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<
    UpdateTechniqueMutation,
    TError,
    UpdateTechniqueMutationVariables,
    TContext
  >
) => {
  return useMutation<UpdateTechniqueMutation, TError, UpdateTechniqueMutationVariables, TContext>({
    mutationKey: ['updateTechnique'],
    mutationFn: (variables?: UpdateTechniqueMutationVariables) =>
      fetchGraphQL<UpdateTechniqueMutation, UpdateTechniqueMutationVariables>(
        UpdateTechniqueDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateTechniqueMutation.getKey = () => ['updateTechnique'];

export const CreateUserDocument = `
    mutation createUser($input: CreateUserInput!) {
  createUser(input: $input) {
    _id
  }
}
    `;

export const useCreateUserMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<CreateUserMutation, TError, CreateUserMutationVariables, TContext>
) => {
  return useMutation<CreateUserMutation, TError, CreateUserMutationVariables, TContext>({
    mutationKey: ['createUser'],
    mutationFn: (variables?: CreateUserMutationVariables) =>
      fetchGraphQL<CreateUserMutation, CreateUserMutationVariables>(
        CreateUserDocument,
        variables
      )(),
    ...options,
  });
};

useCreateUserMutation.getKey = () => ['createUser'];

export const DeleteUserDocument = `
    mutation deleteUser($id: String!) {
  deleteUser(id: $id)
}
    `;

export const useDeleteUserMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<DeleteUserMutation, TError, DeleteUserMutationVariables, TContext>
) => {
  return useMutation<DeleteUserMutation, TError, DeleteUserMutationVariables, TContext>({
    mutationKey: ['deleteUser'],
    mutationFn: (variables?: DeleteUserMutationVariables) =>
      fetchGraphQL<DeleteUserMutation, DeleteUserMutationVariables>(
        DeleteUserDocument,
        variables
      )(),
    ...options,
  });
};

useDeleteUserMutation.getKey = () => ['deleteUser'];

export const UpdateUserDocument = `
    mutation updateUser($id: String!, $input: UpdateUserInput!) {
  updateUser(id: $id, input: $input) {
    _id
  }
}
    `;

export const useUpdateUserMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<UpdateUserMutation, TError, UpdateUserMutationVariables, TContext>
) => {
  return useMutation<UpdateUserMutation, TError, UpdateUserMutationVariables, TContext>({
    mutationKey: ['updateUser'],
    mutationFn: (variables?: UpdateUserMutationVariables) =>
      fetchGraphQL<UpdateUserMutation, UpdateUserMutationVariables>(
        UpdateUserDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateUserMutation.getKey = () => ['updateUser'];

export const GetBattleVersesDocument = `
    query getBattleVerses($id: String!) {
  battle(_id: $id) {
    _id
    name
    slug
    youtubeId
    verses {
      id
      uid
      timestamp
      roundNumber
      speaker
      text
    }
    verseGroups {
      id
      battleId
      roundNumber
      speaker
      startLineId
      endLineId
      startLineUid
      endLineUid
      label
      explanation
      techniques
    }
    rhymeTags {
      id
      lineId
      syllables {
        word
        color
        start
        end
      }
    }
    references {
      id
      scope
      kind
      lineId
      lineUid
      verseGroupId
      start
      end
      targetLineId
      targetLineUid
      targetVerseGroupId
      targetEmceeId
      targetLeagueId
      targetBattleId
      targetEventId
      externalLabel
      externalUrl
    }
    emcees {
      _id
      alias
    }
  }
}
    `;

export const useGetBattleVersesQuery = <TData = GetBattleVersesQuery, TError = unknown>(
  variables: GetBattleVersesQueryVariables,
  options?: Omit<UseQueryOptions<GetBattleVersesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetBattleVersesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetBattleVersesQuery, TError, TData>({
    queryKey: ['getBattleVerses', variables],
    queryFn: fetchGraphQL<GetBattleVersesQuery, GetBattleVersesQueryVariables>(
      GetBattleVersesDocument,
      variables
    ),
    ...options,
  });
};

useGetBattleVersesQuery.getKey = (variables: GetBattleVersesQueryVariables) => [
  'getBattleVerses',
  variables,
];

export const GetBattlesDocument = `
    query getBattles($filters: BattleFilterInput) {
  battles(filters: $filters) {
    edges {
      node {
        _id
        name
        emcees {
          _id
          alias
        }
        event {
          _id
          name
          league {
            _id
            name
          }
        }
        image
        promo
        type
        winners {
          _id
          alias
        }
        youtubeVideoUrls
        youtubeViews
        youtubeLikes
        isComplete
      }
    }
    pageInfo {
      endCursor
      startCursor
      hasNextPage
      hasPreviousPage
      totalPages
      totalCount
    }
  }
}
    `;

export const useGetBattlesQuery = <TData = GetBattlesQuery, TError = unknown>(
  variables?: GetBattlesQueryVariables,
  options?: Omit<UseQueryOptions<GetBattlesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetBattlesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetBattlesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getBattles'] : ['getBattles', variables],
    queryFn: fetchGraphQL<GetBattlesQuery, GetBattlesQueryVariables>(GetBattlesDocument, variables),
    ...options,
  });
};

useGetBattlesQuery.getKey = (variables?: GetBattlesQueryVariables) =>
  variables === undefined ? ['getBattles'] : ['getBattles', variables];

export const GetVersesDocument = `
    query getVerses($filters: BattleFilterInput) {
  battles(filters: $filters) {
    edges {
      node {
        _id
        status
        verse
        verseIsComplete
        name
        slug
        emcees {
          _id
          alias
        }
        updatedBy {
          _id
          emailAddress
        }
        judging {
          judge {
            id
            alias
          }
          votedFor
          content
        }
        updatedAt
        createdBy {
          _id
          emailAddress
        }
        promo
        createdAt
      }
    }
    pageInfo {
      endCursor
      startCursor
      hasNextPage
      hasPreviousPage
      totalPages
      totalCount
    }
  }
}
    `;

export const useGetVersesQuery = <TData = GetVersesQuery, TError = unknown>(
  variables?: GetVersesQueryVariables,
  options?: Omit<UseQueryOptions<GetVersesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetVersesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetVersesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getVerses'] : ['getVerses', variables],
    queryFn: fetchGraphQL<GetVersesQuery, GetVersesQueryVariables>(GetVersesDocument, variables),
    ...options,
  });
};

useGetVersesQuery.getKey = (variables?: GetVersesQueryVariables) =>
  variables === undefined ? ['getVerses'] : ['getVerses', variables];

export const GetContactsDocument = `
    query getContacts($filters: ContactFilterInput) {
  contacts(filters: $filters) {
    edges {
      node {
        _id
        emailAddress
        concern
        archived
        firstName
        lastName
        createdAt
        updatedAt
        ipAddress
      }
    }
    pageInfo {
      totalPages
      currentPage
      hasNextPage
      hasPreviousPage
      totalCount
    }
  }
}
    `;

export const useGetContactsQuery = <TData = GetContactsQuery, TError = unknown>(
  variables?: GetContactsQueryVariables,
  options?: Omit<UseQueryOptions<GetContactsQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetContactsQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetContactsQuery, TError, TData>({
    queryKey: variables === undefined ? ['getContacts'] : ['getContacts', variables],
    queryFn: fetchGraphQL<GetContactsQuery, GetContactsQueryVariables>(
      GetContactsDocument,
      variables
    ),
    ...options,
  });
};

useGetContactsQuery.getKey = (variables?: GetContactsQueryVariables) =>
  variables === undefined ? ['getContacts'] : ['getContacts', variables];

export const GetContactByIdDocument = `
    query getContactById($id: String!) {
  contact(_id: $id) {
    _id
    emailAddress
    concern
    archived
    firstName
    lastName
    createdAt
    updatedAt
  }
}
    `;

export const useGetContactByIdQuery = <TData = GetContactByIdQuery, TError = unknown>(
  variables: GetContactByIdQueryVariables,
  options?: Omit<UseQueryOptions<GetContactByIdQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetContactByIdQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetContactByIdQuery, TError, TData>({
    queryKey: ['getContactById', variables],
    queryFn: fetchGraphQL<GetContactByIdQuery, GetContactByIdQueryVariables>(
      GetContactByIdDocument,
      variables
    ),
    ...options,
  });
};

useGetContactByIdQuery.getKey = (variables: GetContactByIdQueryVariables) => [
  'getContactById',
  variables,
];

export const GetDevStatsDocument = `
    query getDevStats {
  devStats {
    emcees {
      imagesCount {
        mongodb
        s3
        tally
      }
    }
    events {
      imagesCount {
        mongodb
        s3
        tally
      }
    }
    locations {
      imagesCount {
        mongodb
        s3
        tally
      }
    }
    users {
      imagesCount {
        mongodb
        s3
        tally
      }
    }
    leagues {
      imagesCount {
        mongodb
        s3
        tally
      }
    }
    battles {
      imagesCount {
        mongodb
        s3
        tally
      }
    }
  }
}
    `;

export const useGetDevStatsQuery = <TData = GetDevStatsQuery, TError = unknown>(
  variables?: GetDevStatsQueryVariables,
  options?: Omit<UseQueryOptions<GetDevStatsQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetDevStatsQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetDevStatsQuery, TError, TData>({
    queryKey: variables === undefined ? ['getDevStats'] : ['getDevStats', variables],
    queryFn: fetchGraphQL<GetDevStatsQuery, GetDevStatsQueryVariables>(
      GetDevStatsDocument,
      variables
    ),
    ...options,
  });
};

useGetDevStatsQuery.getKey = (variables?: GetDevStatsQueryVariables) =>
  variables === undefined ? ['getDevStats'] : ['getDevStats', variables];

export const GetEmceesDocument = `
    query getEmcees($filters: EmceeFilterInput) {
  emcees(filters: $filters) {
    edges {
      node {
        _id
        accolades
        alias
        firstName
        image
        lastName
        longDescription
        shortDescription
        otherAliases
        imageSource
        wins
        losses
        winRate
        createdAt
        facebook
        instagram
        spotify
        twitter
        youtube
        isComplete
      }
    }
    pageInfo {
      totalCount
      totalPages
      hasNextPage
      hasPreviousPage
    }
  }
}
    `;

export const useGetEmceesQuery = <TData = GetEmceesQuery, TError = unknown>(
  variables?: GetEmceesQueryVariables,
  options?: Omit<UseQueryOptions<GetEmceesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetEmceesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetEmceesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getEmcees'] : ['getEmcees', variables],
    queryFn: fetchGraphQL<GetEmceesQuery, GetEmceesQueryVariables>(GetEmceesDocument, variables),
    ...options,
  });
};

useGetEmceesQuery.getKey = (variables?: GetEmceesQueryVariables) =>
  variables === undefined ? ['getEmcees'] : ['getEmcees', variables];

export const GetEmceesByIdDocument = `
    query getEmceesById($ids: [String!]!) {
  getEmceesById(ids: $ids) {
    alias
    _id
  }
}
    `;

export const useGetEmceesByIdQuery = <TData = GetEmceesByIdQuery, TError = unknown>(
  variables: GetEmceesByIdQueryVariables,
  options?: Omit<UseQueryOptions<GetEmceesByIdQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetEmceesByIdQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetEmceesByIdQuery, TError, TData>({
    queryKey: ['getEmceesById', variables],
    queryFn: fetchGraphQL<GetEmceesByIdQuery, GetEmceesByIdQueryVariables>(
      GetEmceesByIdDocument,
      variables
    ),
    ...options,
  });
};

useGetEmceesByIdQuery.getKey = (variables: GetEmceesByIdQueryVariables) => [
  'getEmceesById',
  variables,
];

export const GetEventsDocument = `
    query getEvents($filters: EventFilterInput) {
  events(filters: $filters) {
    edges {
      node {
        _id
        image
        league {
          name
          _id
        }
        imageSource
        location {
          name
          _id
        }
        name
        date
        isComplete
      }
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      totalPages
      totalCount
    }
  }
}
    `;

export const useGetEventsQuery = <TData = GetEventsQuery, TError = unknown>(
  variables?: GetEventsQueryVariables,
  options?: Omit<UseQueryOptions<GetEventsQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetEventsQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetEventsQuery, TError, TData>({
    queryKey: variables === undefined ? ['getEvents'] : ['getEvents', variables],
    queryFn: fetchGraphQL<GetEventsQuery, GetEventsQueryVariables>(GetEventsDocument, variables),
    ...options,
  });
};

useGetEventsQuery.getKey = (variables?: GetEventsQueryVariables) =>
  variables === undefined ? ['getEvents'] : ['getEvents', variables];

export const GetFeaturedBattlesDocument = `
    query getFeaturedBattles {
  featuredBattles {
    _id
    monthYear
    createdAt
    updatedAt
    battle {
      _id
      name
      slug
      event {
        _id
        name
        league {
          _id
          name
        }
      }
    }
  }
}
    `;

export const useGetFeaturedBattlesQuery = <TData = GetFeaturedBattlesQuery, TError = unknown>(
  variables?: GetFeaturedBattlesQueryVariables,
  options?: Omit<UseQueryOptions<GetFeaturedBattlesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetFeaturedBattlesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetFeaturedBattlesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getFeaturedBattles'] : ['getFeaturedBattles', variables],
    queryFn: fetchGraphQL<GetFeaturedBattlesQuery, GetFeaturedBattlesQueryVariables>(
      GetFeaturedBattlesDocument,
      variables
    ),
    ...options,
  });
};

useGetFeaturedBattlesQuery.getKey = (variables?: GetFeaturedBattlesQueryVariables) =>
  variables === undefined ? ['getFeaturedBattles'] : ['getFeaturedBattles', variables];

export const GetFeedbacksDocument = `
    query getFeedbacks($filters: FeedbackFilterInput) {
  feedbacks(filters: $filters) {
    edges {
      node {
        _id
        content
        page
        pageId
        slug
        field
        createdBy {
          firstName
          lastName
          _id
        }
        ipAddress
        createdAt
        updatedAt
        status
      }
    }
    pageInfo {
      totalPages
      currentPage
      hasNextPage
      hasPreviousPage
      totalCount
    }
  }
}
    `;

export const useGetFeedbacksQuery = <TData = GetFeedbacksQuery, TError = unknown>(
  variables?: GetFeedbacksQueryVariables,
  options?: Omit<UseQueryOptions<GetFeedbacksQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetFeedbacksQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetFeedbacksQuery, TError, TData>({
    queryKey: variables === undefined ? ['getFeedbacks'] : ['getFeedbacks', variables],
    queryFn: fetchGraphQL<GetFeedbacksQuery, GetFeedbacksQueryVariables>(
      GetFeedbacksDocument,
      variables
    ),
    ...options,
  });
};

useGetFeedbacksQuery.getKey = (variables?: GetFeedbacksQueryVariables) =>
  variables === undefined ? ['getFeedbacks'] : ['getFeedbacks', variables];

export const GetBattleByIdDocument = `
    query getBattleById($id: String!) {
  battle(_id: $id) {
    verse
    _id
    name
  }
}
    `;

export const useGetBattleByIdQuery = <TData = GetBattleByIdQuery, TError = unknown>(
  variables: GetBattleByIdQueryVariables,
  options?: Omit<UseQueryOptions<GetBattleByIdQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetBattleByIdQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetBattleByIdQuery, TError, TData>({
    queryKey: ['getBattleById', variables],
    queryFn: fetchGraphQL<GetBattleByIdQuery, GetBattleByIdQueryVariables>(
      GetBattleByIdDocument,
      variables
    ),
    ...options,
  });
};

useGetBattleByIdQuery.getKey = (variables: GetBattleByIdQueryVariables) => [
  'getBattleById',
  variables,
];

export const GetEmceeByIdDocument = `
    query getEmceeById($id: String!) {
  getEmceeById(id: $id) {
    longDescription
    shortDescription
    hometown {
      city
      province
      region
    }
  }
}
    `;

export const useGetEmceeByIdQuery = <TData = GetEmceeByIdQuery, TError = unknown>(
  variables: GetEmceeByIdQueryVariables,
  options?: Omit<UseQueryOptions<GetEmceeByIdQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetEmceeByIdQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetEmceeByIdQuery, TError, TData>({
    queryKey: ['getEmceeById', variables],
    queryFn: fetchGraphQL<GetEmceeByIdQuery, GetEmceeByIdQueryVariables>(
      GetEmceeByIdDocument,
      variables
    ),
    ...options,
  });
};

useGetEmceeByIdQuery.getKey = (variables: GetEmceeByIdQueryVariables) => [
  'getEmceeById',
  variables,
];

export const GetLeagueByIdDocument = `
    query getLeagueById($id: String!) {
  league(_id: $id) {
    _id
    name
    about
  }
}
    `;

export const useGetLeagueByIdQuery = <TData = GetLeagueByIdQuery, TError = unknown>(
  variables: GetLeagueByIdQueryVariables,
  options?: Omit<UseQueryOptions<GetLeagueByIdQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetLeagueByIdQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetLeagueByIdQuery, TError, TData>({
    queryKey: ['getLeagueById', variables],
    queryFn: fetchGraphQL<GetLeagueByIdQuery, GetLeagueByIdQueryVariables>(
      GetLeagueByIdDocument,
      variables
    ),
    ...options,
  });
};

useGetLeagueByIdQuery.getKey = (variables: GetLeagueByIdQueryVariables) => [
  'getLeagueById',
  variables,
];

export const GetLocationByIdDocument = `
    query getLocationById($id: String!) {
  location(_id: $id) {
    _id
    name
    address
    phone
    email
  }
}
    `;

export const useGetLocationByIdQuery = <TData = GetLocationByIdQuery, TError = unknown>(
  variables: GetLocationByIdQueryVariables,
  options?: Omit<UseQueryOptions<GetLocationByIdQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetLocationByIdQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetLocationByIdQuery, TError, TData>({
    queryKey: ['getLocationById', variables],
    queryFn: fetchGraphQL<GetLocationByIdQuery, GetLocationByIdQueryVariables>(
      GetLocationByIdDocument,
      variables
    ),
    ...options,
  });
};

useGetLocationByIdQuery.getKey = (variables: GetLocationByIdQueryVariables) => [
  'getLocationById',
  variables,
];

export const GetFoundersDocument = `
    query getFounders($filters: FounderFilterInput) {
  founders(filters: $filters) {
    edges {
      node {
        _id
        alias
        firstName
        lastName
        slug
        image
        twitter
        facebook
        website
        instagram
      }
    }
    pageInfo {
      totalPages
      currentPage
      hasNextPage
      hasPreviousPage
      totalCount
    }
  }
}
    `;

export const useGetFoundersQuery = <TData = GetFoundersQuery, TError = unknown>(
  variables?: GetFoundersQueryVariables,
  options?: Omit<UseQueryOptions<GetFoundersQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetFoundersQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetFoundersQuery, TError, TData>({
    queryKey: variables === undefined ? ['getFounders'] : ['getFounders', variables],
    queryFn: fetchGraphQL<GetFoundersQuery, GetFoundersQueryVariables>(
      GetFoundersDocument,
      variables
    ),
    ...options,
  });
};

useGetFoundersQuery.getKey = (variables?: GetFoundersQueryVariables) =>
  variables === undefined ? ['getFounders'] : ['getFounders', variables];

export const GetJudgesByIdDocument = `
    query getJudgesById($ids: [String!]!) {
  getJudgesById(ids: $ids) {
    name
    _id
  }
}
    `;

export const useGetJudgesByIdQuery = <TData = GetJudgesByIdQuery, TError = unknown>(
  variables: GetJudgesByIdQueryVariables,
  options?: Omit<UseQueryOptions<GetJudgesByIdQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetJudgesByIdQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetJudgesByIdQuery, TError, TData>({
    queryKey: ['getJudgesById', variables],
    queryFn: fetchGraphQL<GetJudgesByIdQuery, GetJudgesByIdQueryVariables>(
      GetJudgesByIdDocument,
      variables
    ),
    ...options,
  });
};

useGetJudgesByIdQuery.getKey = (variables: GetJudgesByIdQueryVariables) => [
  'getJudgesById',
  variables,
];

export const GetJudgesDocument = `
    query getJudges($filters: JudgeFilterInput) {
  judges(filters: $filters) {
    edges {
      node {
        _id
        name
      }
    }
    pageInfo {
      endCursor
      startCursor
      hasNextPage
      hasPreviousPage
      totalPages
      totalCount
    }
  }
}
    `;

export const useGetJudgesQuery = <TData = GetJudgesQuery, TError = unknown>(
  variables?: GetJudgesQueryVariables,
  options?: Omit<UseQueryOptions<GetJudgesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetJudgesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetJudgesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getJudges'] : ['getJudges', variables],
    queryFn: fetchGraphQL<GetJudgesQuery, GetJudgesQueryVariables>(GetJudgesDocument, variables),
    ...options,
  });
};

useGetJudgesQuery.getKey = (variables?: GetJudgesQueryVariables) =>
  variables === undefined ? ['getJudges'] : ['getJudges', variables];

export const GetLeaguesDocument = `
    query getLeagues($filters: LeagueFilterInput) {
  leagues(filters: $filters) {
    edges {
      node {
        name
        _id
        image
        facebook
        instagram
        website
        twitter
        imageSource
        about
        isComplete
        founder {
          _id
          alias
        }
      }
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      totalPages
      totalCount
    }
  }
}
    `;

export const useGetLeaguesQuery = <TData = GetLeaguesQuery, TError = unknown>(
  variables?: GetLeaguesQueryVariables,
  options?: Omit<UseQueryOptions<GetLeaguesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetLeaguesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetLeaguesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getLeagues'] : ['getLeagues', variables],
    queryFn: fetchGraphQL<GetLeaguesQuery, GetLeaguesQueryVariables>(GetLeaguesDocument, variables),
    ...options,
  });
};

useGetLeaguesQuery.getKey = (variables?: GetLeaguesQueryVariables) =>
  variables === undefined ? ['getLeagues'] : ['getLeagues', variables];

export const GetLocationsDocument = `
    query getLocations($filters: LocationFilterInput) {
  locations(filters: $filters) {
    edges {
      node {
        name
        _id
        address
        email
        phone
        googleEmbedUrl
        createdAt
        updatedAt
        createdBy {
          emailAddress
          username
        }
        region
        province
        updatedBy {
          emailAddress
          username
        }
        image
        imageSource
        isComplete
      }
    }
    pageInfo {
      endCursor
      startCursor
      hasNextPage
      hasPreviousPage
      totalPages
      totalCount
    }
  }
}
    `;

export const useGetLocationsQuery = <TData = GetLocationsQuery, TError = unknown>(
  variables?: GetLocationsQueryVariables,
  options?: Omit<UseQueryOptions<GetLocationsQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetLocationsQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetLocationsQuery, TError, TData>({
    queryKey: variables === undefined ? ['getLocations'] : ['getLocations', variables],
    queryFn: fetchGraphQL<GetLocationsQuery, GetLocationsQueryVariables>(
      GetLocationsDocument,
      variables
    ),
    ...options,
  });
};

useGetLocationsQuery.getKey = (variables?: GetLocationsQueryVariables) =>
  variables === undefined ? ['getLocations'] : ['getLocations', variables];

export const GetAllProvincesDocument = `
    query getAllProvinces {
  provinces {
    name
    region
    id
  }
}
    `;

export const useGetAllProvincesQuery = <TData = GetAllProvincesQuery, TError = unknown>(
  variables?: GetAllProvincesQueryVariables,
  options?: Omit<UseQueryOptions<GetAllProvincesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetAllProvincesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetAllProvincesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getAllProvinces'] : ['getAllProvinces', variables],
    queryFn: fetchGraphQL<GetAllProvincesQuery, GetAllProvincesQueryVariables>(
      GetAllProvincesDocument,
      variables
    ),
    ...options,
  });
};

useGetAllProvincesQuery.getKey = (variables?: GetAllProvincesQueryVariables) =>
  variables === undefined ? ['getAllProvinces'] : ['getAllProvinces', variables];

export const GetReppinsDocument = `
    query getReppins($filters: ReppinFilterInput) {
  reppins(filters: $filters) {
    edges {
      node {
        name
        _id
        imageSource
      }
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      totalPages
      totalCount
    }
  }
}
    `;

export const useGetReppinsQuery = <TData = GetReppinsQuery, TError = unknown>(
  variables?: GetReppinsQueryVariables,
  options?: Omit<UseQueryOptions<GetReppinsQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetReppinsQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetReppinsQuery, TError, TData>({
    queryKey: variables === undefined ? ['getReppins'] : ['getReppins', variables],
    queryFn: fetchGraphQL<GetReppinsQuery, GetReppinsQueryVariables>(GetReppinsDocument, variables),
    ...options,
  });
};

useGetReppinsQuery.getKey = (variables?: GetReppinsQueryVariables) =>
  variables === undefined ? ['getReppins'] : ['getReppins', variables];

export const GetAllSiteSettingsDocument = `
    query GetAllSiteSettings {
  siteSettings {
    _id
    content
    type
    createdAt
    updatedAt
  }
}
    `;

export const useGetAllSiteSettingsQuery = <TData = GetAllSiteSettingsQuery, TError = unknown>(
  variables?: GetAllSiteSettingsQueryVariables,
  options?: Omit<UseQueryOptions<GetAllSiteSettingsQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetAllSiteSettingsQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetAllSiteSettingsQuery, TError, TData>({
    queryKey: variables === undefined ? ['GetAllSiteSettings'] : ['GetAllSiteSettings', variables],
    queryFn: fetchGraphQL<GetAllSiteSettingsQuery, GetAllSiteSettingsQueryVariables>(
      GetAllSiteSettingsDocument,
      variables
    ),
    ...options,
  });
};

useGetAllSiteSettingsQuery.getKey = (variables?: GetAllSiteSettingsQueryVariables) =>
  variables === undefined ? ['GetAllSiteSettings'] : ['GetAllSiteSettings', variables];

export const GetTechniquesDocument = `
    query getTechniques($filters: TechniqueFilterInput) {
  techniques(filters: $filters) {
    edges {
      node {
        name
        _id
      }
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      totalPages
      totalCount
    }
  }
}
    `;

export const useGetTechniquesQuery = <TData = GetTechniquesQuery, TError = unknown>(
  variables?: GetTechniquesQueryVariables,
  options?: Omit<UseQueryOptions<GetTechniquesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetTechniquesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetTechniquesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getTechniques'] : ['getTechniques', variables],
    queryFn: fetchGraphQL<GetTechniquesQuery, GetTechniquesQueryVariables>(
      GetTechniquesDocument,
      variables
    ),
    ...options,
  });
};

useGetTechniquesQuery.getKey = (variables?: GetTechniquesQueryVariables) =>
  variables === undefined ? ['getTechniques'] : ['getTechniques', variables];

export const GetAllUsersDocument = `
    query getAllUsers($filterInput: FilterInput) {
  users(filters: $filterInput) {
    edges {
      node {
        _id
        username
        lastName
        firstName
        image
        role
        emailAddress
      }
    }
    pageInfo {
      endCursor
      startCursor
      hasNextPage
      hasPreviousPage
      totalPages
      totalCount
    }
  }
}
    `;

export const useGetAllUsersQuery = <TData = GetAllUsersQuery, TError = unknown>(
  variables?: GetAllUsersQueryVariables,
  options?: Omit<UseQueryOptions<GetAllUsersQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetAllUsersQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetAllUsersQuery, TError, TData>({
    queryKey: variables === undefined ? ['getAllUsers'] : ['getAllUsers', variables],
    queryFn: fetchGraphQL<GetAllUsersQuery, GetAllUsersQueryVariables>(
      GetAllUsersDocument,
      variables
    ),
    ...options,
  });
};

useGetAllUsersQuery.getKey = (variables?: GetAllUsersQueryVariables) =>
  variables === undefined ? ['getAllUsers'] : ['getAllUsers', variables];

export const GetUserRoleDocument = `
    query getUserRole($id: String!) {
  getUserRole(id: $id) {
    role
  }
}
    `;

export const useGetUserRoleQuery = <TData = GetUserRoleQuery, TError = unknown>(
  variables: GetUserRoleQueryVariables,
  options?: Omit<UseQueryOptions<GetUserRoleQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetUserRoleQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetUserRoleQuery, TError, TData>({
    queryKey: ['getUserRole', variables],
    queryFn: fetchGraphQL<GetUserRoleQuery, GetUserRoleQueryVariables>(
      GetUserRoleDocument,
      variables
    ),
    ...options,
  });
};

useGetUserRoleQuery.getKey = (variables: GetUserRoleQueryVariables) => ['getUserRole', variables];

export const SearchVerseGroupsDocument = `
    query searchVerseGroups($query: String, $battleId: String, $limit: Int) {
  searchVerseGroups(query: $query, battleId: $battleId, limit: $limit) {
    id
    battleId
    battleName
    roundNumber
    speaker
    startLineId
    endLineId
    startLineUid
    endLineUid
    label
    explanation
    techniques
  }
}
    `;

export const useSearchVerseGroupsQuery = <TData = SearchVerseGroupsQuery, TError = unknown>(
  variables?: SearchVerseGroupsQueryVariables,
  options?: Omit<UseQueryOptions<SearchVerseGroupsQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<SearchVerseGroupsQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<SearchVerseGroupsQuery, TError, TData>({
    queryKey: variables === undefined ? ['searchVerseGroups'] : ['searchVerseGroups', variables],
    queryFn: fetchGraphQL<SearchVerseGroupsQuery, SearchVerseGroupsQueryVariables>(
      SearchVerseGroupsDocument,
      variables
    ),
    ...options,
  });
};

useSearchVerseGroupsQuery.getKey = (variables?: SearchVerseGroupsQueryVariables) =>
  variables === undefined ? ['searchVerseGroups'] : ['searchVerseGroups', variables];
