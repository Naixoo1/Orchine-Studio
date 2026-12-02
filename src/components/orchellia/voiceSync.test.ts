import { describe, expect, it } from 'vitest';
import {
  computeWordCountFromCharIndex,
  computeWordCountFromProgress,
  estimateSpeechDurationMs,
  sanitizeForSpeech,
  selectPreferredEnglishVoice,
  splitSpeechWords,
} from './voiceSync';

describe('Orchéllia voiceSync utilities', () => {
  it('splits words cleanly while collapsing extra whitespace', () => {
    expect(splitSpeechWords('  Floravé   uses   Bunga Telang.  ')).toEqual([
      'Floravé',
      'uses',
      'Bunga',
      'Telang.',
    ]);
    expect(splitSpeechWords('   ')).toEqual([]);
  });

  it('sanitizes markdown formatting without altering spoken pricing or names', () => {
    expect(sanitizeForSpeech('**Floravé** ($285) — *Atelier* `Silk`')).toBe(
      'Floravé ($285) — Atelier Silk'
    );
  });

  it('maps audio playback ratio accurately to revealed word counts', () => {
    expect(computeWordCountFromProgress(0, 10)).toBe(0);
    expect(computeWordCountFromProgress(0.05, 10)).toBe(1);
    expect(computeWordCountFromProgress(0.5, 10)).toBe(5);
    expect(computeWordCountFromProgress(1, 10)).toBe(10);
    expect(computeWordCountFromProgress(1.4, 10)).toBe(10);
  });

  it('maps SpeechSynthesis charIndex boundaries to the exact word count', () => {
    const text = 'Welcome to Orchiné Studio in Karawang.';
    expect(computeWordCountFromCharIndex(text, 0)).toBe(1); // Welcome
    expect(computeWordCountFromCharIndex(text, 8)).toBe(2); // to
    expect(computeWordCountFromCharIndex(text, 11)).toBe(3); // Orchiné
    expect(computeWordCountFromCharIndex(text, 29)).toBe(6); // Karawang.
  });

  it('computes sensible duration estimates for fallback pacing', () => {
    expect(estimateSpeechDurationMs('')).toBe(0);
    expect(estimateSpeechDurationMs('Hello world')).toBeGreaterThanOrEqual(1600);
    expect(estimateSpeechDurationMs('word '.repeat(60))).toBeGreaterThan(15_000);
  });

  it('selects natural English editorial voices over fallback voices', () => {
    const picked = selectPreferredEnglishVoice([
      { name: 'System French', lang: 'fr-FR', localService: true },
      { name: 'Microsoft David Desktop', lang: 'en-US', localService: true },
      { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', localService: false },
    ]);
    expect(picked?.name).toContain('Aria');
  });
});
