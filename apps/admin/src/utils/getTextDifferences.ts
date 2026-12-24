const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

interface TextDifferencesResult {
  originalText: string;
  newText: string;
}

export const getTextDifferences = (
  originalText: string,
  newText: string
): TextDifferencesResult => {
  if (!originalText || !newText) {
    return { originalText: escapeHtml(originalText ?? ''), newText: escapeHtml(newText ?? '') };
  }

  const words1 = originalText.split(' ').map(escapeHtml);
  const words2 = newText.split(' ').map(escapeHtml);
  const maxLength = Math.max(words1.length, words2.length);

  const highlighted1: string[] = [];
  const highlighted2: string[] = [];

  for (let i = 0; i < maxLength; i++) {
    const word1 = words1[i] || '';
    const word2 = words2[i] || '';

    if (word1 !== word2) {
      highlighted1.push(
        `<mark style="background-color: #ff6b6b; color: white; padding: 2px 4px; border-radius: 3px;">${word1}</mark>`
      );
      highlighted2.push(
        `<mark style="background-color: #51cf66; color: white; padding: 2px 4px; border-radius: 3px;">${word2}</mark>`
      );
    } else {
      highlighted1.push(word1);
      highlighted2.push(word2);
    }
  }

  return {
    originalText: highlighted1.join(' '),
    newText: highlighted2.join(' '),
  };
};
