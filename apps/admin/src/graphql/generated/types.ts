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

export type BaseBattleFilterInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  emcees?: InputMaybe<Array<Scalars['String']['input']>>;
  event?: InputMaybe<Scalars['String']['input']>;
  hashtags?: InputMaybe<Array<Scalars['String']['input']>>;
  isPublished?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  promo?: InputMaybe<Scalars['Boolean']['input']>;
  slug?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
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
  name: Scalars['String']['output'];
  promo: Scalars['Boolean']['output'];
  slug?: Maybe<Scalars['String']['output']>;
  type: BattleType;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
  verse?: Maybe<Verse>;
  winners?: Maybe<Array<Emcee>>;
  youtubeVideoUrls: Array<Scalars['String']['output']>;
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
  _id?: InputMaybe<Scalars['String']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  createdBy?: InputMaybe<Scalars['String']['input']>;
  emcees?: InputMaybe<Array<Scalars['String']['input']>>;
  event?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  hashtags?: InputMaybe<Array<Scalars['String']['input']>>;
  isPublished?: InputMaybe<Scalars['Boolean']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  promo?: InputMaybe<Scalars['Boolean']['input']>;
  queryField?: InputMaybe<Scalars['String']['input']>;
  searchText?: InputMaybe<Scalars['String']['input']>;
  slug?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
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

export type CollectionStats = {
  __typename?: 'CollectionStats';
  collectionCount: Scalars['Int']['output'];
  imagesCount: ImageCount;
};

export type CreateBattleInput = {
  createdBy?: InputMaybe<Scalars['String']['input']>;
  emcees: Array<Scalars['String']['input']>;
  event: Scalars['String']['input'];
  hashtags?: InputMaybe<Array<Scalars['String']['input']>>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  promo?: InputMaybe<Scalars['Boolean']['input']>;
  type: BattleType;
  verse?: InputMaybe<Scalars['String']['input']>;
  winners?: InputMaybe<Array<Scalars['String']['input']>>;
  youtubeVideoUrls: Array<Scalars['String']['input']>;
};

export type CreateEmceeInput = {
  accolades?: Array<Scalars['String']['input']>;
  alias: Scalars['String']['input'];
  createdBy?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  longDescription?: InputMaybe<Scalars['String']['input']>;
  otherAliases?: Array<Scalars['String']['input']>;
  shortDescription?: InputMaybe<Scalars['String']['input']>;
};

export type CreateEventInput = {
  createdBy?: InputMaybe<Scalars['String']['input']>;
  date: Scalars['DateTime']['input'];
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  league: Scalars['String']['input'];
  location: Scalars['String']['input'];
  name: Scalars['String']['input'];
};

export type CreateLeagueInput = {
  createdBy?: InputMaybe<Scalars['String']['input']>;
  facebook?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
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
  name: Scalars['String']['input'];
  phone?: InputMaybe<Scalars['String']['input']>;
  province: Scalars['String']['input'];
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

export type CreateVerseInput = {
  _id: Scalars['String']['input'];
  battle: Scalars['String']['input'];
  createdBy?: InputMaybe<Scalars['String']['input']>;
  verse?: InputMaybe<Scalars['String']['input']>;
};

export type DevStats = {
  __typename?: 'DevStats';
  battles: CollectionStats;
  emcees: CollectionStats;
  events: CollectionStats;
  leagues: CollectionStats;
  locations: CollectionStats;
  users: CollectionStats;
  verses: CollectionStats;
};

/** The status of the document */
export enum DocumentStatus {
  Empty = 'EMPTY',
  InProgress = 'IN_PROGRESS',
  Published = 'PUBLISHED',
}

export type Emcee = {
  __typename?: 'Emcee';
  _id: Scalars['String']['output'];
  accolades: Array<Scalars['String']['output']>;
  /** Emcee Alias - e.g. Loonie */
  alias: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  firstName?: Maybe<Scalars['String']['output']>;
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  imageSource?: Maybe<Scalars['String']['output']>;
  lastName?: Maybe<Scalars['String']['output']>;
  longDescription?: Maybe<Scalars['String']['output']>;
  losses: Scalars['Int']['output'];
  otherAliases?: Maybe<Array<Scalars['String']['output']>>;
  shortDescription?: Maybe<Scalars['String']['output']>;
  slug?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
  winRate: Scalars['Int']['output'];
  wins: Scalars['Int']['output'];
};

export type EmceeConnection = {
  __typename?: 'EmceeConnection';
  edges: Array<EmceeEdge>;
  pageInfo: PageInfo;
};

export type EmceeEdge = {
  __typename?: 'EmceeEdge';
  node: Emcee;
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

export type EventSelect = {
  __typename?: 'EventSelect';
  _id: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type FilterInput = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  queryField?: InputMaybe<Scalars['String']['input']>;
  searchText?: InputMaybe<Scalars['String']['input']>;
};

export type ImageCount = {
  __typename?: 'ImageCount';
  mongodb: Scalars['Int']['output'];
  s3: Scalars['Int']['output'];
  tally: Scalars['Boolean']['output'];
};

export type League = {
  __typename?: 'League';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy: User;
  facebook?: Maybe<Scalars['String']['output']>;
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  imageSource?: Maybe<Scalars['String']['output']>;
  instagram?: Maybe<Scalars['String']['output']>;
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

export type LeagueSelect = {
  __typename?: 'LeagueSelect';
  _id: Scalars['String']['output'];
  name: Scalars['String']['output'];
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

export type LoginUserInput = {
  emailAddress: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type Mutation = {
  __typename?: 'Mutation';
  createBattle: Battle;
  createEmcee: Emcee;
  createEvent: Event;
  createLeague: League;
  createLocation: Location;
  createUser: User;
  createVerse: Verse;
  deleteBattle: Scalars['Boolean']['output'];
  deleteEmcee: Scalars['Boolean']['output'];
  deleteEvent: Scalars['Boolean']['output'];
  deleteLeague: Scalars['Boolean']['output'];
  deleteLocation: Scalars['Boolean']['output'];
  deleteUser: Scalars['Boolean']['output'];
  deleteVerse: Scalars['Boolean']['output'];
  loginUser: AuthResponse;
  updateBattle: Battle;
  updateEmcee: Emcee;
  updateEvent: Event;
  updateLeague: League;
  updateLocation: Location;
  updateUser: User;
  updateVerse: Verse;
};

export type MutationCreateBattleArgs = {
  input: CreateBattleInput;
};

export type MutationCreateEmceeArgs = {
  input: CreateEmceeInput;
};

export type MutationCreateEventArgs = {
  input: CreateEventInput;
};

export type MutationCreateLeagueArgs = {
  input: CreateLeagueInput;
};

export type MutationCreateLocationArgs = {
  input: CreateLocationInput;
};

export type MutationCreateUserArgs = {
  input: CreateUserInput;
};

export type MutationCreateVerseArgs = {
  input: CreateVerseInput;
};

export type MutationDeleteBattleArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteEmceeArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteEventArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteLeagueArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteLocationArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteUserArgs = {
  id: Scalars['String']['input'];
};

export type MutationDeleteVerseArgs = {
  id: Scalars['String']['input'];
};

export type MutationLoginUserArgs = {
  input: LoginUserInput;
};

export type MutationUpdateBattleArgs = {
  id: Scalars['String']['input'];
  input: UpdateBattleInput;
};

export type MutationUpdateEmceeArgs = {
  id: Scalars['String']['input'];
  input: UpdateEmceeInput;
};

export type MutationUpdateEventArgs = {
  id: Scalars['String']['input'];
  input: UpdateEventInput;
};

export type MutationUpdateLeagueArgs = {
  id: Scalars['String']['input'];
  input: UpdateLeagueInput;
};

export type MutationUpdateLocationArgs = {
  id: Scalars['String']['input'];
  input: UpdateLocationInput;
};

export type MutationUpdateUserArgs = {
  id: Scalars['String']['input'];
  input: UpdateUserInput;
};

export type MutationUpdateVerseArgs = {
  id: Scalars['String']['input'];
  input: UpdateVerseInput;
};

export type PageInfo = {
  __typename?: 'PageInfo';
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
  devStats: DevStats;
  emcee: Emcee;
  emceeLeagueStats: EmceeLeagueStats;
  emceeStats: EmceeStats;
  emceeTypeStats: EmceeTypeStats;
  emcees: EmceeConnection;
  event: Event;
  events: EventConnection;
  getAllEvents: Array<EventSelect>;
  getAllLeagues: Array<LeagueSelect>;
  getEmceeBattles: Array<Battle>;
  getEventBattles: Array<Battle>;
  league: League;
  leagues: LeagueConnection;
  location: Location;
  locationBySlug: Location;
  locations: LocationConnection;
  provinces: Array<Province>;
  regions: Array<Region>;
  user: User;
  users: UserConnection;
  verse: Verse;
  verses: VerseConnection;
};

export type QueryBattleArgs = {
  filters: BaseBattleFilterInput;
};

export type QueryBattlesArgs = {
  filters?: InputMaybe<BattleFilterInput>;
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
  filters?: InputMaybe<FilterInput>;
};

export type QueryEventArgs = {
  _id: Scalars['String']['input'];
};

export type QueryEventsArgs = {
  filters?: InputMaybe<FilterInput>;
};

export type QueryGetEmceeBattlesArgs = {
  emceeId: Scalars['String']['input'];
};

export type QueryGetEventBattlesArgs = {
  eventId: Scalars['String']['input'];
};

export type QueryLeagueArgs = {
  _id: Scalars['String']['input'];
};

export type QueryLeaguesArgs = {
  filters?: InputMaybe<FilterInput>;
};

export type QueryLocationArgs = {
  _id: Scalars['String']['input'];
};

export type QueryLocationBySlugArgs = {
  slug: Scalars['String']['input'];
};

export type QueryLocationsArgs = {
  filters?: InputMaybe<FilterInput>;
};

export type QueryUserArgs = {
  _id: Scalars['String']['input'];
};

export type QueryUsersArgs = {
  filters?: InputMaybe<FilterInput>;
};

export type QueryVerseArgs = {
  _id: Scalars['String']['input'];
};

export type QueryVersesArgs = {
  filters?: InputMaybe<FilterInput>;
};

export type Region = {
  __typename?: 'Region';
  id: Scalars['String']['output'];
  label: Scalars['String']['output'];
  name: Scalars['String']['output'];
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
  name?: InputMaybe<Scalars['String']['input']>;
  promo?: InputMaybe<Scalars['Boolean']['input']>;
  type?: InputMaybe<BattleType>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  winners?: InputMaybe<Array<Scalars['String']['input']>>;
  youtubeVideoUrls?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type UpdateEmceeInput = {
  accolades?: Array<Scalars['String']['input']>;
  alias?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  longDescription?: InputMaybe<Scalars['String']['input']>;
  otherAliases?: InputMaybe<Array<Scalars['String']['input']>>;
  shortDescription?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateEventInput = {
  date?: InputMaybe<Scalars['DateTime']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateLeagueInput = {
  facebook?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  imageSource?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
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
  name?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
  province?: InputMaybe<Scalars['String']['input']>;
  region?: InputMaybe<Scalars['String']['input']>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateUserInput = {
  emailAddress?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  imageBlurHash?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  role?: Scalars['String']['input'];
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  username?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateVerseInput = {
  status?: InputMaybe<DocumentStatus>;
  updatedBy?: InputMaybe<Scalars['String']['input']>;
  verse?: InputMaybe<Scalars['String']['input']>;
};

export type User = {
  __typename?: 'User';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  createdBy?: Maybe<User>;
  emailAddress: Scalars['String']['output'];
  firstName: Scalars['String']['output'];
  image?: Maybe<Scalars['String']['output']>;
  imageBlurHash?: Maybe<Scalars['String']['output']>;
  lastName: Scalars['String']['output'];
  password: Scalars['String']['output'];
  role: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
  updatedBy?: Maybe<User>;
  username?: Maybe<Scalars['String']['output']>;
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

export type Verse = {
  __typename?: 'Verse';
  _id: Scalars['String']['output'];
  battle: Battle;
  createdBy: User;
  status: Scalars['String']['output'];
  updatedBy?: Maybe<User>;
  verse?: Maybe<Scalars['String']['output']>;
};

export type VerseConnection = {
  __typename?: 'VerseConnection';
  edges: Array<VerseEdge>;
  pageInfo: PageInfo;
};

export type VerseEdge = {
  __typename?: 'VerseEdge';
  node: Verse;
};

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

export type UpdateVerseMutationVariables = Exact<{
  id: Scalars['String']['input'];
  input: UpdateVerseInput;
}>;

export type UpdateVerseMutation = {
  __typename?: 'Mutation';
  updateVerse: { __typename?: 'Verse'; _id: string };
};

export type GetBattlesQueryVariables = Exact<{
  filterInput?: InputMaybe<BattleFilterInput>;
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
        imageBlurHash?: string | null;
        promo: boolean;
        type: BattleType;
        youtubeVideoUrls: Array<string>;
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

export type GetAllEmceesQueryVariables = Exact<{
  filterInput?: InputMaybe<FilterInput>;
}>;

export type GetAllEmceesQuery = {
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

export type GetAllEventsQueryVariables = Exact<{
  filterInput?: InputMaybe<FilterInput>;
}>;

export type GetAllEventsQuery = {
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
        league?: { __typename?: 'League'; name: string; _id: string } | null;
        location?: { __typename?: 'Location'; name: string; _id: string } | null;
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

export type GetAllLeaguesQueryVariables = Exact<{
  filterInput?: InputMaybe<FilterInput>;
}>;

export type GetAllLeaguesQuery = {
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

export type GetAllLocationsQueryVariables = Exact<{
  filterInput?: InputMaybe<FilterInput>;
}>;

export type GetAllLocationsQuery = {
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
        createdBy: { __typename?: 'User'; emailAddress: string; username?: string | null };
        updatedBy?: { __typename?: 'User'; emailAddress: string; username?: string | null } | null;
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
        username?: string | null;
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

export type GetAllVersesQueryVariables = Exact<{
  filterInput?: InputMaybe<FilterInput>;
}>;

export type GetAllVersesQuery = {
  __typename?: 'Query';
  verses: {
    __typename?: 'VerseConnection';
    edges: Array<{
      __typename?: 'VerseEdge';
      node: {
        __typename?: 'Verse';
        _id: string;
        verse?: string | null;
        status: string;
        battle: { __typename?: 'Battle'; name: string };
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

export const UpdateVerseDocument = `
    mutation updateVerse($id: String!, $input: UpdateVerseInput!) {
  updateVerse(id: $id, input: $input) {
    _id
  }
}
    `;

export const useUpdateVerseMutation = <TError = unknown, TContext = unknown>(
  options?: UseMutationOptions<UpdateVerseMutation, TError, UpdateVerseMutationVariables, TContext>
) => {
  return useMutation<UpdateVerseMutation, TError, UpdateVerseMutationVariables, TContext>({
    mutationKey: ['updateVerse'],
    mutationFn: (variables?: UpdateVerseMutationVariables) =>
      fetchGraphQL<UpdateVerseMutation, UpdateVerseMutationVariables>(
        UpdateVerseDocument,
        variables
      )(),
    ...options,
  });
};

useUpdateVerseMutation.getKey = () => ['updateVerse'];

export const GetBattlesDocument = `
    query getBattles($filterInput: BattleFilterInput) {
  battles(filters: $filterInput) {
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
        imageBlurHash
        promo
        type
        winners {
          _id
          alias
        }
        youtubeVideoUrls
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

export const GetAllEmceesDocument = `
    query getAllEmcees($filterInput: FilterInput) {
  emcees(filters: $filterInput) {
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

export const useGetAllEmceesQuery = <TData = GetAllEmceesQuery, TError = unknown>(
  variables?: GetAllEmceesQueryVariables,
  options?: Omit<UseQueryOptions<GetAllEmceesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetAllEmceesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetAllEmceesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getAllEmcees'] : ['getAllEmcees', variables],
    queryFn: fetchGraphQL<GetAllEmceesQuery, GetAllEmceesQueryVariables>(
      GetAllEmceesDocument,
      variables
    ),
    ...options,
  });
};

useGetAllEmceesQuery.getKey = (variables?: GetAllEmceesQueryVariables) =>
  variables === undefined ? ['getAllEmcees'] : ['getAllEmcees', variables];

export const GetAllEventsDocument = `
    query getAllEvents($filterInput: FilterInput) {
  events(filters: $filterInput) {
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

export const useGetAllEventsQuery = <TData = GetAllEventsQuery, TError = unknown>(
  variables?: GetAllEventsQueryVariables,
  options?: Omit<UseQueryOptions<GetAllEventsQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetAllEventsQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetAllEventsQuery, TError, TData>({
    queryKey: variables === undefined ? ['getAllEvents'] : ['getAllEvents', variables],
    queryFn: fetchGraphQL<GetAllEventsQuery, GetAllEventsQueryVariables>(
      GetAllEventsDocument,
      variables
    ),
    ...options,
  });
};

useGetAllEventsQuery.getKey = (variables?: GetAllEventsQueryVariables) =>
  variables === undefined ? ['getAllEvents'] : ['getAllEvents', variables];

export const GetAllLeaguesDocument = `
    query getAllLeagues($filterInput: FilterInput) {
  leagues(filters: $filterInput) {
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

export const useGetAllLeaguesQuery = <TData = GetAllLeaguesQuery, TError = unknown>(
  variables?: GetAllLeaguesQueryVariables,
  options?: Omit<UseQueryOptions<GetAllLeaguesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetAllLeaguesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetAllLeaguesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getAllLeagues'] : ['getAllLeagues', variables],
    queryFn: fetchGraphQL<GetAllLeaguesQuery, GetAllLeaguesQueryVariables>(
      GetAllLeaguesDocument,
      variables
    ),
    ...options,
  });
};

useGetAllLeaguesQuery.getKey = (variables?: GetAllLeaguesQueryVariables) =>
  variables === undefined ? ['getAllLeagues'] : ['getAllLeagues', variables];

export const GetAllLocationsDocument = `
    query getAllLocations($filterInput: FilterInput) {
  locations(filters: $filterInput) {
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

export const useGetAllLocationsQuery = <TData = GetAllLocationsQuery, TError = unknown>(
  variables?: GetAllLocationsQueryVariables,
  options?: Omit<UseQueryOptions<GetAllLocationsQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetAllLocationsQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetAllLocationsQuery, TError, TData>({
    queryKey: variables === undefined ? ['getAllLocations'] : ['getAllLocations', variables],
    queryFn: fetchGraphQL<GetAllLocationsQuery, GetAllLocationsQueryVariables>(
      GetAllLocationsDocument,
      variables
    ),
    ...options,
  });
};

useGetAllLocationsQuery.getKey = (variables?: GetAllLocationsQueryVariables) =>
  variables === undefined ? ['getAllLocations'] : ['getAllLocations', variables];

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

export const GetAllVersesDocument = `
    query getAllVerses($filterInput: FilterInput) {
  verses(filters: $filterInput) {
    edges {
      node {
        _id
        battle {
          name
        }
        verse
        status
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

export const useGetAllVersesQuery = <TData = GetAllVersesQuery, TError = unknown>(
  variables?: GetAllVersesQueryVariables,
  options?: Omit<UseQueryOptions<GetAllVersesQuery, TError, TData>, 'queryKey'> & {
    queryKey?: UseQueryOptions<GetAllVersesQuery, TError, TData>['queryKey'];
  }
) => {
  return useQuery<GetAllVersesQuery, TError, TData>({
    queryKey: variables === undefined ? ['getAllVerses'] : ['getAllVerses', variables],
    queryFn: fetchGraphQL<GetAllVersesQuery, GetAllVersesQueryVariables>(
      GetAllVersesDocument,
      variables
    ),
    ...options,
  });
};

useGetAllVersesQuery.getKey = (variables?: GetAllVersesQueryVariables) =>
  variables === undefined ? ['getAllVerses'] : ['getAllVerses', variables];
