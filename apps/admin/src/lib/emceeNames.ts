/**
 * Puts the names of a battle's emcees right in text that was written down by
 * ear. A name is recognised by its sound, never by being nearly the same:
 * Tagalog has too many short words that are one letter away from a name.
 */

/** The most words a name of one word is heard as, such as "O Nax" for Onaks. */
const SPLIT_WORDS = 3;
/** Shorter sounds are ordinary words too often to be taken for a name without a capital letter. */
const SHORTEST_PLAIN_SOUND = 4;

/** Two spellings with the same key are said the same way. */
export function soundKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/ph/g, 'f')
    .replace(/x/g, 'ks')
    .replace(/qu/g, 'kw')
    .replace(/ck|q/g, 'k')
    .replace(/c(?!h)/g, 'k')
    .replace(/z/g, 's')
    .replace(/mh/g, 'm')
    .replace(/oo/g, 'u')
    .replace(/(?:ie|ee|ey|y)/g, 'i')
    .replace(/(.)\1+/g, '$1');
}

const sameLetters = (left: string, right: string) => left.toLowerCase() === right.toLowerCase();
const startsWithCapital = (word: string) => /^\P{L}*\p{Lu}/u.test(word);

/** A word without the punctuation around it, which a replacement keeps. */
const WORD = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u;
const ENDS_PHRASE = /[,.!?;:]$/;

/** `text` with every misheard name of `names` spelled as it should be. */
export function correctEmceeNames(text: string, names: string[]): string {
  const byKey = new Map(names.map((name) => [soundKey(name), name.trim()]));
  byKey.delete('');
  if (byKey.size === 0) {
    return text;
  }
  const longest = Math.max(SPLIT_WORDS, ...names.map((name) => name.trim().split(/\s+/).length));
  const words = text.split(' ');
  const result: string[] = [];

  for (let at = 0; at < words.length;) {
    let used = 1;
    let written = words[at];
    for (let size = Math.min(longest, words.length - at); size >= 1; size -= 1) {
      const heard = words.slice(at, at + size);
      // A name does not run across a comma.
      if (heard.slice(0, -1).some((word) => ENDS_PHRASE.test(word))) {
        continue;
      }
      const [, before, spoken, after] = heard.join(' ').match(WORD) ?? [];
      const key = soundKey(spoken ?? '');
      const name = byKey.get(key);
      if (!name) {
        continue;
      }
      if (!sameLetters(spoken, name)) {
        // The first word of a line has a capital letter whatever it is.
        const looksLikeName = heard.some(
          (word, index) => at + index > 0 && startsWithCapital(word)
        );
        if (!looksLikeName && (size > 1 || key.length < SHORTEST_PLAIN_SOUND)) {
          continue;
        }
        written = `${before}${name}${after}`;
      } else {
        written = heard.join(' ');
      }
      used = size;
      break;
    }
    result.push(written);
    at += used;
  }
  return result.join(' ');
}
