export interface UsernameGenerationOptions {
  maxLength?: number;
  addDigits?: boolean;
  digitsLength?: number;
}

const adjectives = [
  'cool',
  'awesome',
  'amazing',
  'brilliant',
  'creative',
  'dynamic',
  'energetic',
  'friendly',
  'happy',
  'inspiring',
  'joyful',
  'kind',
  'lively',
  'magnificent',
  'nice',
  'optimistic',
  'passionate',
  'radiant',
  'stellar',
  'vibrant',
  'wonderful',
  'bright',
  'clever',
  'daring',
  'elegant',
  'fierce',
  'gentle',
  'heroic',
  'intelligent',
  'jovial',
  'keen',
  'loyal',
  'mystic',
  'noble',
  'outstanding',
];

const nouns = [
  'user',
  'player',
  'star',
  'hero',
  'champion',
  'warrior',
  'explorer',
  'adventurer',
  'creator',
  'artist',
  'genius',
  'master',
  'legend',
  'phoenix',
  'dragon',
  'tiger',
  'eagle',
  'wolf',
  'lion',
  'bear',
  'fox',
  'raven',
  'falcon',
  'panther',
  'thunder',
  'lightning',
  'storm',
  'flame',
  'shadow',
  'moon',
  'sun',
  'star',
  'ocean',
  'mountain',
  'river',
  'forest',
  'desert',
  'valley',
  'peak',
  'crystal',
];

export function generateUniqueUsername(
  email?: string,
  options: UsernameGenerationOptions = {},
): string {
  const defaultOptions: Required<UsernameGenerationOptions> = {
    maxLength: 20,
    addDigits: true,
    digitsLength: 3,
  };

  const config = { ...defaultOptions, ...options };

  try {
    let baseUsername = '';

    if (email) {
      // Extract name from email (part before @)
      const emailName = email.split('@')[0];
      // Clean and use email name as base
      baseUsername = emailName
        .replace(/[^a-zA-Z0-9]/g, '')
        .toLowerCase()
        .slice(0, 10);
    }

    // If no email or email name is too short, generate random
    if (!baseUsername || baseUsername.length < 3) {
      const adjective =
        adjectives[Math.floor(Math.random() * adjectives.length)];
      const noun = nouns[Math.floor(Math.random() * nouns.length)];
      baseUsername = `${adjective}${noun}`;
    }

    // Ensure it's not too long
    if (
      baseUsername.length >
      config.maxLength - (config.addDigits ? config.digitsLength : 0)
    ) {
      baseUsername = baseUsername.slice(
        0,
        config.maxLength - (config.addDigits ? config.digitsLength : 0),
      );
    }

    // Add digits if requested
    if (config.addDigits) {
      const digits = Math.floor(
        Math.random() * Math.pow(10, config.digitsLength),
      )
        .toString()
        .padStart(config.digitsLength, '0');
      baseUsername = `${baseUsername}${digits}`;
    }

    // Ensure final length is within limits
    if (baseUsername.length > config.maxLength) {
      baseUsername = baseUsername.slice(0, config.maxLength);
    }

    // Ensure minimum length
    if (baseUsername.length < 3) {
      baseUsername = `user${Date.now().toString().slice(-4)}`;
    }

    return baseUsername;
  } catch (error) {
    // Fallback to timestamp-based username
    const timestamp = Date.now().toString().slice(-4);
    return `user${timestamp}`;
  }
}
