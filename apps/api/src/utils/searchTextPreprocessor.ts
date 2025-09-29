/**
 * Text preprocessing utilities for better search matching
 * Optimized for Filipino/Tagalog text search with typo tolerance
 */

export interface SearchPreprocessorOptions {
  removeHtml?: boolean;
  normalizePunctuation?: boolean;
  expandCommonTypos?: boolean;
  addPhoneticVariations?: boolean;
}

const DEFAULT_OPTIONS: SearchPreprocessorOptions = {
  removeHtml: true,
  normalizePunctuation: true,
  expandCommonTypos: true,
  addPhoneticVariations: true,
};

/**
 * Common Filipino typos and their corrections
 * Based on common keyboard mistakes and phonetic similarities
 */
const FILIPINO_TYPO_MAP: Record<string, string[]> = {
  // Common keyboard typos
  ng: ['mg', 'ng', 'nq'],
  ka: ['ka', 'qa', 'kq'],
  sa: ['sa', 'za', 'xa'],
  na: ['na', 'ma', 'ba'],
  ko: ['ko', 'qo', 'k0'],
  mo: ['mo', 'm0', 'n0'],
  yo: ['yo', 'y0', 'i0'],

  // Phonetic similarities
  sya: ['siya', 'sya', 'sha'],
  nya: ['niya', 'nya', 'nia'],
  kya: ['kiya', 'kya', 'kia'],

  // Common word variations
  yung: ['yong', 'yung', 'iung'],
  lang: ['lng', 'lang', 'lamg'],
  naman: ['nmn', 'naman', 'namn'],
  talaga: ['tlga', 'talaga', 'talafa'],
};

/**
 * Clean and normalize text for search
 */
export function cleanSearchText(
  text: string,
  options: SearchPreprocessorOptions = {},
): string {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  if (!text || typeof text !== 'string') return '';

  let cleaned = text;

  // Remove HTML tags if needed
  if (opts.removeHtml) {
    cleaned = cleaned.replace(/<[^>]*>/g, ' ');
  }

  // Normalize punctuation
  if (opts.normalizePunctuation) {
    cleaned = cleaned
      // Replace multiple punctuation with single space
      .replace(/[^\w\s\-']/g, ' ')
      // Replace multiple spaces with single space
      .replace(/\s+/g, ' ');
  }

  // Convert to lowercase and trim
  cleaned = cleaned.toLowerCase().trim();

  return cleaned;
}

/**
 * Expand search terms with common typos and variations
 */
export function expandSearchTerms(searchText: string): string[] {
  const cleanText = cleanSearchText(searchText);
  const words = cleanText.split(' ').filter((word) => word.length > 0);
  const expandedTerms: Set<string> = new Set();

  // Add original search text
  expandedTerms.add(cleanText);

  // Add individual words
  words.forEach((word) => {
    expandedTerms.add(word);

    // Add typo variations for each word
    Object.entries(FILIPINO_TYPO_MAP).forEach(([correct, variations]) => {
      if (word.includes(correct)) {
        variations.forEach((variation) => {
          const variantWord = word.replace(correct, variation);
          expandedTerms.add(variantWord);
        });
      }

      // Reverse mapping - if word contains a typo, add the correct form
      if (variations.includes(word)) {
        expandedTerms.add(correct);
        const correctedText = cleanText.replace(word, correct);
        expandedTerms.add(correctedText);
      }
    });
  });

  return Array.from(expandedTerms).filter((term) => term.length > 0);
}

/**
 * Build MongoDB text search query with expanded terms
 */
export function buildTextSearchQuery(searchText: string): Record<string, any> {
  if (!searchText || typeof searchText !== 'string') {
    return {};
  }

  const expandedTerms = expandSearchTerms(searchText);

  // Create a text search query that includes all variations
  const searchQuery = expandedTerms.join(' ');

  return {
    $text: {
      $search: searchQuery,
      $caseSensitive: false,
      $diacriticSensitive: false,
    },
  };
}

/**
 * Calculate simple relevance score for search results
 */
export function calculateRelevanceScore(
  searchText: string,
  resultText: string,
  textScore?: number,
): number {
  if (!searchText || !resultText) return 0;

  const cleanSearch = cleanSearchText(searchText);
  const cleanResult = cleanSearchText(resultText);

  let score = textScore || 0;

  // Bonus for exact phrase match
  if (cleanResult.includes(cleanSearch)) {
    score += 10;
  }

  // Bonus for word matches
  const searchWords = cleanSearch.split(' ');
  const matchedWords = searchWords.filter((word) =>
    cleanResult.includes(word),
  ).length;

  score += (matchedWords / searchWords.length) * 5;

  return Math.round(score * 100) / 100;
}

/**
 * Compute Levenshtein distance between two strings
 */
export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0),
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, // deletion
        dp[i][j - 1] + 1, // insertion
        dp[i - 1][j - 1] + cost, // substitution
      );
    }
  }

  return dp[m][n];
}

/**
 * Find the first <p>...</p> paragraph containing the phrase approximately.
 * Returns the original paragraph HTML if a match is found, otherwise null.
 */
export function findMatchingParagraph(
  searchText: string,
  verseHtml: string,
): string | null {
  if (!verseHtml || !searchText) return null;

  const cleanQuery = cleanSearchText(searchText);
  const paragraphRegex = /<p>([\s\S]*?)<\/p>/gi;
  const paragraphs = Array.from(verseHtml.matchAll(paragraphRegex)).map(
    (m) => m[0],
  );

  const maxEdits = Math.max(2, Math.floor(cleanQuery.length * 0.12));

  for (const paragraphHtml of paragraphs) {
    const cleanedParagraph = cleanSearchText(paragraphHtml);

    // Fast path: exact contains
    if (cleanedParagraph.includes(cleanQuery)) {
      return paragraphHtml;
    }

    // Approximate matching: scan a sliding window roughly the length of the query
    const diff = 2; // allow small difference in window length
    const minLen = Math.max(1, cleanQuery.length - diff);
    const maxLen = cleanQuery.length + diff;

    for (let i = 0; i < cleanedParagraph.length - minLen; i++) {
      const len = Math.min(maxLen, cleanedParagraph.length - i);
      const window = cleanedParagraph.substring(i, i + len);
      const dist = levenshteinDistance(cleanQuery, window);
      if (dist <= maxEdits) {
        return paragraphHtml;
      }
    }
  }

  return null;
}
