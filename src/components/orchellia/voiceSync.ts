/**
 * Pure coordination utilities for synchronizing Orchéllia's spoken audio
 * (OpenAI Sol TTS or Browser Web Speech API) with word-by-word chat streaming.
 */

export function splitSpeechWords(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return trimmed.split(/\s+/);
}

export function sanitizeForSpeech(text: string): string {
  return text
    .replace(/[*_`~#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function computeWordCountFromProgress(progressRatio: number, totalWords: number): number {
  if (totalWords <= 0 || !Number.isFinite(progressRatio)) return 0;
  if (progressRatio <= 0) return 0;
  if (progressRatio >= 1) return totalWords;
  return Math.min(totalWords, Math.max(1, Math.ceil(progressRatio * totalWords)));
}

export function computeWordCountFromCharIndex(
  text: string,
  charIndex: number,
  charLength = 0
): number {
  const words = splitSpeechWords(text);
  if (words.length === 0) return 0;
  if (!Number.isFinite(charIndex) || charIndex < 0) return 1;

  const trimmed = text.trim();
  const targetOffset = Math.max(0, charIndex + Math.max(0, charLength > 0 ? charLength - 1 : 0));

  let matchedCount = 1;
  const wordRegex = /\S+/g;
  let idx = 0;
  let match: RegExpExecArray | null;

  while ((match = wordRegex.exec(trimmed)) !== null) {
    idx += 1;
    if (match.index <= targetOffset) {
      matchedCount = idx;
    } else {
      break;
    }
  }

  return Math.min(words.length, Math.max(1, matchedCount));
}

export function estimateSpeechDurationMs(text: string, wordsPerMinute = 155): number {
  const words = splitSpeechWords(text);
  if (words.length === 0) return 0;
  const effectiveWpm = Math.max(80, wordsPerMinute);
  return Math.max(1600, Math.round((words.length / effectiveWpm) * 60_000));
}

export function selectPreferredEnglishVoice<
  T extends { name: string; lang: string; localService?: boolean }
>(voices: readonly T[]): T | null {
  if (!voices || voices.length === 0) return null;

  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = enVoices.length > 0 ? enVoices : voices;

  const scoreVoice = (voice: T): number => {
    const lowerName = voice.name.toLowerCase();
    const lowerLang = voice.lang.toLowerCase();
    let score = 0;
    if (lowerLang === 'en-us' || lowerLang === 'en-gb') score += 4;
    if (lowerName.includes('natural')) score += 6;
    if (lowerName.includes('aria') || lowerName.includes('jenny') || lowerName.includes('samantha')) {
      score += 5;
    }
    if (lowerName.includes('google') && lowerName.includes('english')) score += 4;
    if (lowerName.includes('female') || lowerName.includes('sonia') || lowerName.includes('libby')) {
      score += 3;
    }
    if (voice.localService === false) score += 2;
    return score;
  };

  let best = pool[0];
  let bestScore = scoreVoice(best);
  for (let i = 1; i < pool.length; i++) {
    const candidate = pool[i];
    const score = scoreVoice(candidate);
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  return best;
}
