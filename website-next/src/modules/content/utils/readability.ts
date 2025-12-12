/**
 * Readability Analysis Utilities
 * Implements Flesch-Kincaid Grade Level and other metrics.
 */

export interface ReadabilityMetrics {
  wordCount: number;
  sentenceCount: number;
  syllableCount: number;
  fleschKincaidGrade: number;
  readingEase: number;
  readingTimeMinutes: number;
}

export function countSyllables(word: string): number {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const syllables = word.match(/[aeiouy]{1,2}/g);
  return syllables ? syllables.length : 1;
}

export function analyzeReadability(text: string): ReadabilityMetrics {
  if (!text) {
    return {
      wordCount: 0,
      sentenceCount: 0,
      syllableCount: 0,
      fleschKincaidGrade: 0,
      readingEase: 0,
      readingTimeMinutes: 0
    };
  }

  // Remove HTML tags if any
  const cleanText = text.replace(/<[^>]*>/g, ' ');
  
  const words = cleanText.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  
  // Approximate sentence count by splitting on . ! ?
  const sentences = cleanText.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const sentenceCount = Math.max(1, sentences.length);
  
  let syllableCount = 0;
  words.forEach(w => {
    syllableCount += countSyllables(w);
  });

  // Flesch-Kincaid Grade Level
  // Formula: 0.39 * (words/sentences) + 11.8 * (syllables/words) - 15.59
  const avgWordsPerSentence = wordCount / sentenceCount;
  const avgSyllablesPerWord = syllableCount / wordCount;
  
  const fleschKincaidGrade = (0.39 * avgWordsPerSentence) + (11.8 * avgSyllablesPerWord) - 15.59;

  // Flesch Reading Ease
  // Formula: 206.835 - 1.015 * (words/sentences) - 84.6 * (syllables/words)
  const readingEase = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);

  // Reading Time (avg 200 words per minute)
  const readingTimeMinutes = Math.ceil(wordCount / 200);

  return {
    wordCount,
    sentenceCount,
    syllableCount,
    fleschKincaidGrade: Math.max(0, Number(fleschKincaidGrade.toFixed(1))),
    readingEase: Math.max(0, Math.min(100, Number(readingEase.toFixed(1)))),
    readingTimeMinutes
  };
}
