/* eslint-disable */
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** A date-time string at UTC, such as 2019-12-03T09:54:33Z, compliant with the date-time format. */
  DateTime: { input: any; output: any; }
};

export type Battle = {
  __typename?: 'Battle';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  name: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type CreateBattleInput = {
  name: Scalars['String']['input'];
};

export type CreateEmceeInput = {
  accolades?: Array<Scalars['String']['input']>;
  alias: Scalars['String']['input'];
  avatar?: InputMaybe<Scalars['String']['input']>;
  avatar_blur_hash?: InputMaybe<Scalars['String']['input']>;
  avatar_source_url?: InputMaybe<Scalars['String']['input']>;
  first_name?: InputMaybe<Scalars['String']['input']>;
  last_name?: InputMaybe<Scalars['String']['input']>;
  long_description?: InputMaybe<Scalars['String']['input']>;
  other_aliases?: Array<Scalars['String']['input']>;
  short_description?: InputMaybe<Scalars['String']['input']>;
};

export type CreateEventInput = {
  date: Array<Scalars['DateTime']['input']>;
  league: Array<Scalars['String']['input']>;
  location: Array<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};

export type CreateLeagueInput = {
  cover?: InputMaybe<Scalars['String']['input']>;
  cover_blur_hash?: InputMaybe<Scalars['String']['input']>;
  facebook?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  twitter?: InputMaybe<Scalars['String']['input']>;
  website?: InputMaybe<Scalars['String']['input']>;
};

export type CreateLocationInput = {
  image?: InputMaybe<Scalars['String']['input']>;
  image_blur_hash?: InputMaybe<Scalars['String']['input']>;
  latitude: Scalars['Float']['input'];
  longitude: Scalars['Float']['input'];
  name: Scalars['String']['input'];
};

export type CreateUserInput = {
  confirmPassword: Scalars['String']['input'];
  emailAddress: Scalars['String']['input'];
  firstName?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  password: Scalars['String']['input'];
  role?: Scalars['String']['input'];
  username?: InputMaybe<Scalars['String']['input']>;
};

export type Emcee = {
  __typename?: 'Emcee';
  _id: Scalars['String']['output'];
  accolades: Array<Scalars['String']['output']>;
  /** Emcee Alias - e.g. Loonie */
  alias: Scalars['String']['output'];
  avatar: Scalars['String']['output'];
  avatar_hashblur: Scalars['String']['output'];
  avatar_source_url: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  first_name: Scalars['String']['output'];
  last_name: Scalars['String']['output'];
  long_description: Scalars['String']['output'];
  other_aliases: Array<Scalars['String']['output']>;
  short_description: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type Event = {
  __typename?: 'Event';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  date: Array<Scalars['DateTime']['output']>;
  league: League;
  location: Location;
  name: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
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

export type FilterInput = {
  after?: InputMaybe<Scalars['String']['input']>;
  before?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  last?: InputMaybe<Scalars['Int']['input']>;
  queryField?: InputMaybe<Scalars['String']['input']>;
  searchText?: InputMaybe<Scalars['String']['input']>;
};

export type League = {
  __typename?: 'League';
  _id: Scalars['String']['output'];
  cover?: Maybe<Scalars['String']['output']>;
  cover_blur_hash?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  facebook?: Maybe<Scalars['String']['output']>;
  instagram?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  twitter?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['DateTime']['output'];
  website?: Maybe<Scalars['String']['output']>;
};

export type ListBattleInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
};

export type ListEmceeInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
};

export type ListLeagueInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
  cover?: InputMaybe<Scalars['String']['input']>;
  cover_blur_hash?: InputMaybe<Scalars['String']['input']>;
  facebook?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  twitter?: InputMaybe<Scalars['String']['input']>;
  website?: InputMaybe<Scalars['String']['input']>;
};

export type ListLocationInput = {
  _id?: InputMaybe<Scalars['String']['input']>;
};

export type Location = {
  __typename?: 'Location';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  image: Scalars['String']['output'];
  image_blur_hash: Scalars['String']['output'];
  latitude: Scalars['Float']['output'];
  longitude: Scalars['Float']['output'];
  name: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  createBattle: Battle;
  createEmcee: Emcee;
  createEvent: Event;
  createLeague: League;
  createLocation: Location;
  createUser: User;
  deleteBattle: Scalars['Boolean']['output'];
  deleteEmcee: Scalars['Boolean']['output'];
  deleteEvent: Scalars['Boolean']['output'];
  deleteLeague: Scalars['Boolean']['output'];
  deleteLocation: Scalars['Boolean']['output'];
  deleteUser: Scalars['Boolean']['output'];
  updateBattle: Battle;
  updateEmcee: Emcee;
  updateEvent: Event;
  updateLeague: League;
  updateLocation: Location;
  updateUser: User;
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

export type PageInfo = {
  __typename?: 'PageInfo';
  endCursor?: Maybe<Scalars['String']['output']>;
  hasNextPage: Scalars['Boolean']['output'];
  hasPreviousPage: Scalars['Boolean']['output'];
  startCursor?: Maybe<Scalars['String']['output']>;
};

export type Query = {
  __typename?: 'Query';
  battle: Battle;
  battles: Array<Battle>;
  emcee: Emcee;
  emcees: Array<Emcee>;
  event: Event;
  events: EventConnection;
  league: League;
  leagues: Array<League>;
  location: Location;
  locations: Array<Location>;
  user: User;
  users: UserConnection;
};


export type QueryBattleArgs = {
  _id: Scalars['String']['input'];
};


export type QueryBattlesArgs = {
  filters?: InputMaybe<ListBattleInput>;
};


export type QueryEmceeArgs = {
  _id: Scalars['String']['input'];
};


export type QueryEmceesArgs = {
  filters?: InputMaybe<ListEmceeInput>;
};


export type QueryEventArgs = {
  _id: Scalars['String']['input'];
};


export type QueryEventsArgs = {
  filters?: InputMaybe<FilterInput>;
};


export type QueryLeagueArgs = {
  _id: Scalars['String']['input'];
};


export type QueryLeaguesArgs = {
  filters?: InputMaybe<ListLeagueInput>;
};


export type QueryLocationArgs = {
  _id: Scalars['String']['input'];
};


export type QueryLocationsArgs = {
  filters?: InputMaybe<ListLocationInput>;
};


export type QueryUserArgs = {
  _id: Scalars['String']['input'];
};


export type QueryUsersArgs = {
  filters?: InputMaybe<FilterInput>;
};

export type UpdateBattleInput = {
  name?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateEmceeInput = {
  accolades?: Array<Scalars['String']['input']>;
  alias: Scalars['String']['input'];
  avatar?: InputMaybe<Scalars['String']['input']>;
  avatar_blur_hash?: InputMaybe<Scalars['String']['input']>;
  avatar_source_url?: InputMaybe<Scalars['String']['input']>;
  first_name?: InputMaybe<Scalars['String']['input']>;
  last_name?: InputMaybe<Scalars['String']['input']>;
  long_description?: InputMaybe<Scalars['String']['input']>;
  other_aliases?: Array<Scalars['String']['input']>;
  short_description?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateEventInput = {
  date: Array<Scalars['DateTime']['input']>;
  league: Array<Scalars['String']['input']>;
  location: Array<Scalars['String']['input']>;
  name: Scalars['String']['input'];
};

export type UpdateLeagueInput = {
  cover?: InputMaybe<Scalars['String']['input']>;
  cover_blur_hash?: InputMaybe<Scalars['String']['input']>;
  facebook?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  twitter?: InputMaybe<Scalars['String']['input']>;
  website?: InputMaybe<Scalars['String']['input']>;
};

export type UpdateLocationInput = {
  image?: InputMaybe<Scalars['String']['input']>;
  image_blur_hash?: InputMaybe<Scalars['String']['input']>;
  latitude: Scalars['Float']['input'];
  longitude: Scalars['Float']['input'];
  name: Scalars['String']['input'];
};

export type UpdateUserInput = {
  emailAddress?: InputMaybe<Scalars['String']['input']>;
  firstName?: InputMaybe<Scalars['String']['input']>;
  image?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  username?: InputMaybe<Scalars['String']['input']>;
};

export type User = {
  __typename?: 'User';
  _id: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  emailAddress: Scalars['String']['output'];
  firstName?: Maybe<Scalars['String']['output']>;
  image?: Maybe<Scalars['String']['output']>;
  lastName?: Maybe<Scalars['String']['output']>;
  role: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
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
