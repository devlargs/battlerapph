import { PREFIXES } from '../constants/prefixes';
import { CollectionType } from '../modules/dev-stats/dev-stats.service';

export const MOCK_URLS = {
  S3_BUCKET_BASE: 'https://test-bucket.s3.amazonaws.com',
  EXAMPLE_BASE: 'https://example.com',
  GOOGLE_MAPS_BASE: 'https://maps.google.com/embed',
} as const;

export const MOCK_IMAGE_URLS = {
  S3_TEST_IMAGE: `${MOCK_URLS.S3_BUCKET_BASE}/test-image.jpg`,
  S3_UPDATED_IMAGE: `${MOCK_URLS.S3_BUCKET_BASE}/updated-image.jpg`,
  S3_USER_OLD_IMAGE: `${MOCK_URLS.S3_BUCKET_BASE}/test/user/old-image.jpg`,
  EXAMPLE_IMAGE: `${MOCK_URLS.EXAMPLE_BASE}/image.jpg`,
  EXAMPLE_OLD_IMAGE: `${MOCK_URLS.EXAMPLE_BASE}/old.jpg`,
  EXAMPLE_NEW_IMAGE: `${MOCK_URLS.EXAMPLE_BASE}/new.jpg`,
  EXAMPLE_LOCATION_IMAGE: `${MOCK_URLS.EXAMPLE_BASE}/location-image.jpg`,
  EXAMPLE_UPDATED_LOCATION_IMAGE: `${MOCK_URLS.EXAMPLE_BASE}/updated-location-image.jpg`,
  EXAMPLE_SOURCE_IMAGE: `${MOCK_URLS.EXAMPLE_BASE}/source-image.jpg`,
  EXAMPLE_UPDATED_SOURCE_IMAGE: `${MOCK_URLS.EXAMPLE_BASE}/updated-source.jpg`,
  EVENT_IMAGE: `${MOCK_URLS.S3_BUCKET_BASE}/event-image.jpg`,
  EVENT_IMAGE_2: `${MOCK_URLS.S3_BUCKET_BASE}/event-image-2.jpg`,
  EVENT_IMAGE_SOURCE: `${MOCK_URLS.EXAMPLE_BASE}/event-source.jpg`,
  EVENT_IMAGE_SOURCE_2: `${MOCK_URLS.EXAMPLE_BASE}/event-source-2.jpg`,
  BATTLE_IMAGE: `${MOCK_URLS.S3_BUCKET_BASE}/battle-image.jpg`,
  BATTLE_IMAGE_2: `${MOCK_URLS.S3_BUCKET_BASE}/battle-image-2.jpg`,
  FOUNDER_IMAGE: `${MOCK_URLS.S3_BUCKET_BASE}/founder-image.jpg`,
} as const;

export const MOCK_BLUR_HASHES = {
  TEST_BLUR_HASH: 'data:image/jpeg;base64,test-blur-hash',
  UPDATED_BLUR_HASH: 'data:image/jpeg;base64,updated-blur-hash',
  LEAGUE_BLUR_HASH: 'L5H2EC=PM+yV0g-mq.wG9c010J}I',
  EVENT_BLUR_HASH: 'L5H2EC=PM+yV0g-mq.wG9c010J}I',
  EVENT_BLUR_HASH_2: 'L5H2EC=PM+yV0g-mq.wG9c010J}I',
  BATTLE_BLUR_HASH: 'L5H2EC=PM+yV0g-mq.wG9c010J}I',
  BATTLE_BLUR_HASH_2: 'L5H2EC=PM+yV0g-mq.wG9c010J}I',
  FOUNDER_BLUR_HASH: 'L5H2EC=PM+yV0g-mq.wG9c010J}I',
} as const;

export const MOCK_IDS = {
  USER_ID: `${PREFIXES.user}_123`,
  USER_ID_2: `${PREFIXES.user}_456`,
  LOCATION_ID: `${PREFIXES.location}_123`,
  LOCATION_ID_2: `${PREFIXES.location}_456`,
  CREATOR_ID: `${PREFIXES.creator}_123`,
  CREATOR_ID_2: `${PREFIXES.creator}_456`,
  FOUNDER_ID: `${PREFIXES.founder}_123`,
  FOUNDER_ID_2: `${PREFIXES.founder}_456`,
  LEAGUE_ID: `${PREFIXES.league}_123`,
  LEAGUE_ID_2: `${PREFIXES.league}_456`,
  EVENT_ID: `${PREFIXES.event}_123`,
  EVENT_ID_1: `${PREFIXES.event}_123`,
  EVENT_ID_2: `${PREFIXES.event}_456`,
  EVENT_ID_3: `${PREFIXES.event}_789`,
  EMCEE_ID: `${PREFIXES.emcee}_123`,
  EMCEE_ID_2: `${PREFIXES.emcee}_456`,
  EMCEE_ID_3: `${PREFIXES.emcee}_789`,
  EMCEE_ID_4: `${PREFIXES.emcee}_101`,
  BATTLE_ID: `${PREFIXES.battle}_123`,
  BATTLE_ID_2: `${PREFIXES.battle}_456`,
  BATTLE_ID_3: `${PREFIXES.battle}_789`,
  BATTLE_RECORD_ID: `${PREFIXES.battleRecord}_123`,
  BATTLE_RECORD_ID_2: `${PREFIXES.battleRecord}_456`,
  BATTLE_RECORD_ID_3: `${PREFIXES.battleRecord}_789`,
  TECHNIQUE_ID: `${PREFIXES.technique}_123`,
  TECHNIQUE_ID_2: `${PREFIXES.technique}_456`,
  REPPIN_ID: 'rpn_test_reppin_id',
  CONTACT_ID: `${PREFIXES.contact}_123`,
  CONTACT_ID_2: `${PREFIXES.contact}_456`,
  JUDGE_ID: `${PREFIXES.judge}_123`,
  JUDGE_ID_2: `${PREFIXES.judge}_456`,
} as const;

export const MOCK_EMAILS = {
  TEST_USER: 'test@example.com',
  NEW_USER: 'new@example.com',
  UPDATED_USER: 'updated@example.com',
  JANE_USER: 'jane@example.com',
  TEST_LOCATION: 'test@location.com',
  NEW_LOCATION: 'new@location.com',
  UPDATED_LOCATION: 'updated@location.com',
} as const;

export const MOCK_PHONES = {
  TEST_LOCATION: '+1234567890',
  UPDATED_LOCATION: '+0987654321',
  NEW_LOCATION: '+1111111111',
  UPDATED_LOCATION_2: '+2222222222',
} as const;

export const MOCK_GOOGLE_EMBED_URLS = {
  TEST: `${MOCK_URLS.GOOGLE_MAPS_BASE}?test`,
  UPDATED: `${MOCK_URLS.GOOGLE_MAPS_BASE}?updated`,
  NEW: `${MOCK_URLS.GOOGLE_MAPS_BASE}?new`,
} as const;

export const MOCK_PROVINCES = {
  ONTARIO: 'Ontario',
  QUEBEC: 'Quebec',
  METRO_MANILA: 'Metro Manila',
  CEBU: 'Cebu',
} as const;

export const MOCK_REGIONS = {
  CENTRAL: 'Central',
  EASTERN: 'Eastern',
} as const;

export const MOCK_NAMES = {
  JOHN: 'John',
  JANE: 'Jane',
  DOE: 'Doe',
  SMITH: 'Smith',
  UPDATED: 'Updated',
  TEST_LOCATION: 'Test Location',
  UPDATED_TEST_LOCATION: 'Updated Test Location',
  NEW_TEST_LOCATION: 'New Test Location',
  LEAGUE_NAME: 'Test League',
  EVENT_NAME: 'Test Event',
  EVENT_NAME_2: 'Another Test Event',
  EMCEE_ALIAS: 'Loonie',
  EMCEE_ALIAS_2: 'Gloc-9',
  BATTLE_NAME: 'Epic Battle',
  BATTLE_NAME_2: 'Ultimate Battle',
  TECHNIQUE_NAME: 'Freestyle',
  TECHNIQUE_NAME_2: 'Written',
  FOUNDER_NAME: 'John Doe',
  FOUNDER_NAME_2: 'Jane Smith',
} as const;

export const MOCK_ADDRESSES = {
  TEST_STREET: '123 Test Street',
  UPDATED_STREET: '456 Updated Street',
  NEW_STREET: '789 New Street',
} as const;

export const MOCK_USERNAMES = {
  JOHN_DOE: 'johndoe',
  JANE_SMITH: 'janesmith',
  UPDATED_USER: 'updateduser',
} as const;

export const MOCK_SLUGS = {
  TEST_LOCATION: 'test-location',
  UPDATED_TEST_LOCATION: 'updated-test-location',
  LEAGUE_SLUG: 'test-league',
  EVENT_SLUG: 'test-event',
  EVENT_SLUG_2: 'another-test-event',
  EMCEE_SLUG: 'loonie',
  EMCEE_SLUG_2: 'gloc-9',
  BATTLE_SLUG: 'epic-battle',
  BATTLE_SLUG_2: 'ultimate-battle',
  TECHNIQUE_SLUG: 'freestyle',
  TECHNIQUE_SLUG_2: 'written',
  FLIPTOP: 'fliptop',
} as const;

export const MOCK_PASSWORDS = {
  HASHED: 'hashedPassword',
  PLAIN: 'password123',
} as const;

export const MOCK_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
  SUPER_ADMIN: 'superadmin',
} as const;

export const MOCK_SOCIAL_URLS = {
  FACEBOOK_TEST: 'https://facebook.com/testleague',
  FACEBOOK_UPDATED: 'https://facebook.com/updatedleague',
  FACEBOOK_EMCEE: 'https://facebook.com/testemcee',
  FACEBOOK_EMCEE_UPDATED: 'https://facebook.com/updatedemcee',
  FACEBOOK_FOUNDER: 'https://facebook.com/testfounder',
  FACEBOOK_FOUNDER_UPDATED: 'https://facebook.com/updatedfounder',
  INSTAGRAM_TEST: 'https://instagram.com/testleague',
  INSTAGRAM_UPDATED: 'https://instagram.com/updatedleague',
  INSTAGRAM_EMCEE: 'https://instagram.com/testemcee',
  INSTAGRAM_EMCEE_UPDATED: 'https://instagram.com/updatedemcee',
  INSTAGRAM_FOUNDER: 'https://instagram.com/testfounder',
  INSTAGRAM_FOUNDER_UPDATED: 'https://instagram.com/updatedfounder',
  TWITTER_TEST: 'https://x.com/testleague',
  TWITTER_UPDATED: 'https://x.com/updatedleague',
  TWITTER_EMCEE: 'https://x.com/testemcee',
  TWITTER_EMCEE_UPDATED: 'https://x.com/updatedemcee',
  TWITTER_FOUNDER: 'https://x.com/testfounder',
  TWITTER_FOUNDER_UPDATED: 'https://x.com/updatedfounder',
  YOUTUBE_EMCEE: 'https://youtube.com/@testemcee',
  YOUTUBE_EMCEE_UPDATED: 'https://youtube.com/@updatedemcee',
  SPOTIFY_EMCEE: 'https://open.spotify.com/artist/testemcee',
  SPOTIFY_EMCEE_UPDATED: 'https://open.spotify.com/artist/updatedemcee',
  WEBSITE_TEST: 'https://testleague.com',
  WEBSITE_UPDATED: 'https://updatedleague.com',
  WEBSITE_FOUNDER: 'https://testfounder.com',
  WEBSITE_FOUNDER_UPDATED: 'https://updatedfounder.com',
} as const;

export const MOCK_LEAGUE_IMAGES = {
  S3_IMAGE: `${MOCK_URLS.S3_BUCKET_BASE}/league-image.jpg`,
  S3_UPDATED_IMAGE: `${MOCK_URLS.S3_BUCKET_BASE}/updated-league-image.jpg`,
  SOURCE_IMAGE: `${MOCK_URLS.EXAMPLE_BASE}/source-image.jpg`,
  UPDATED_SOURCE_IMAGE: `${MOCK_URLS.EXAMPLE_BASE}/updated-source-image.jpg`,
} as const;

export const MOCK_DEV_STATS = {
  COLLECTION_STATS: {
    imagesCount: {
      s3: 10,
      mongodb: 10,
      tally: true,
    },
    collectionCount: 25,
  },
  COLLECTION_STATS_MISMATCH: {
    imagesCount: {
      s3: 10,
      mongodb: 8,
      tally: false,
    },
    collectionCount: 25,
  },
  FULL_STATS: {
    emcees: {
      imagesCount: {
        s3: 10,
        mongodb: 10,
        tally: true,
      },
      collectionCount: 25,
    },
    locations: {
      imagesCount: {
        s3: 15,
        mongodb: 15,
        tally: true,
      },
      collectionCount: 30,
    },
    events: {
      imagesCount: {
        s3: 20,
        mongodb: 20,
        tally: true,
      },
      collectionCount: 40,
    },
    users: {
      imagesCount: {
        s3: 5,
        mongodb: 5,
        tally: true,
      },
      collectionCount: 10,
    },
    leagues: {
      imagesCount: {
        s3: 8,
        mongodb: 8,
        tally: true,
      },
      collectionCount: 12,
    },
    battles: {
      imagesCount: {
        s3: 12,
        mongodb: 12,
        tally: true,
      },
      collectionCount: 18,
    },
  },
  PARTIAL_STATS: {
    emcees: {
      imagesCount: {
        s3: 10,
        mongodb: 10,
        tally: true,
      },
      collectionCount: 25,
    },
    battles: {
      imagesCount: {
        s3: 12,
        mongodb: 12,
        tally: true,
      },
      collectionCount: 18,
    },
  },
} as const;

export const MOCK_COLLECTION_TYPES = {
  ALL: [
    'emcees',
    'locations',
    'events',
    'users',
    'leagues',
    'battles',
  ] as CollectionType[],
  PARTIAL: ['emcees', 'battles'] as CollectionType[],
  SINGLE: ['emcees'] as CollectionType[],
};
