/**
 * Text Processing Utilities for Search Module
 * Handles Unicode normalization, diacritics, and stop words.
 */

const VIETNAMESE_MAP: Record<string, string> = {
  'a': '[aAàÀáÁạẠảẢãÃâÂầẦấẤậẬẩẨẫẪăĂằẰắẮặẶẳẲẵẴ]',
  'e': '[eEèÈéÉẹẸẻẺẽẼêÊềỀếẾệỆểỂễỄ]',
  'i': '[iIìÌíÍịỊỉỈĩĨ]',
  'o': '[oOòÒóÓọỌỏỎõÕôÔồỒốỐộỘổỔỗỖơƠờỜớỚợỢởỞỡỠ]',
  'u': '[uUùÙúÚụỤủỦũŨưƯừỪứỨựỰửỬữỮ]',
  'y': '[yYỳỲýÝỵỴỷỶỹỸ]',
  'd': '[dDđĐ]',
};

const STOP_WORDS = new Set([
  // Vietnamese
  'của', 'là', 'những', 'cái', 'được', 'và', 'các', 'có', 'trong', 'đã', 'cho', 'người',
  // English
  'the', 'is', 'at', 'which', 'on', 'and', 'or', 'of', 'a', 'an', 'in', 'to'
]);

/**
 * Creates a RegExp that matches the query string regardless of Vietnamese accents.
 * Example: "duong" matches "dưỡng", "dương", "đường"
 */
export function createFuzzyRegex(query: string): RegExp {
  // 1. Remove stop words (optional, can be aggressive)
  // const cleanQuery = removeStopWords(query); 
  
  const normalized = query.toLowerCase().trim();
  let regexStr = '';
  
  for (const char of normalized) {
    if (VIETNAMESE_MAP[char]) {
      regexStr += VIETNAMESE_MAP[char];
    } else {
      // Escape special regex chars
      const escaped = char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Make it case insensitive inline: a -> [aA]
      if (/[a-z]/.test(char)) {
         regexStr += `[${char}${char.toUpperCase()}]`;
      } else {
         regexStr += escaped;
      }
    }
  }
  
  return new RegExp(regexStr);
}

/**
 * Removes common stop words from the query
 */
export function removeStopWords(query: string): string {
  return query
    .split(/\s+/)
    .filter(word => !STOP_WORDS.has(word.toLowerCase()))
    .join(' ');
}

/**
 * Normalizes a string to NFD form (decomposing accents)
 * Useful for strict comparison if needed.
 */
export function normalizeString(str: string): string {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
