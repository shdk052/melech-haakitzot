import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateUpdatedScores,
  clampBurnScore,
  clampPlayerPoints,
  findSavedFavoriteId,
  getCrowdReaction,
  normalizeIntensity,
  pickRandomPrompt,
  sanitizePhotoUrl,
  sanitizeRoastPayload,
} from './roastLogic';
import type { FavoriteRoast } from '../types';

test('clampBurnScore bounds values between 1 and 100', () => {
  assert.equal(clampBurnScore(-10), 1);
  assert.equal(clampBurnScore(0), 1);
  assert.equal(clampBurnScore(72.6), 73);
  assert.equal(clampBurnScore(150), 100);
  assert.equal(clampBurnScore(Number.NaN), 50);
});

test('clampPlayerPoints bounds values between 5 and 25', () => {
  assert.equal(clampPlayerPoints(1), 5);
  assert.equal(clampPlayerPoints(14.4), 14);
  assert.equal(clampPlayerPoints(99), 25);
  assert.equal(clampPlayerPoints(Number.POSITIVE_INFINITY), 10);
});

test('normalizeIntensity falls back to MEDIUM for invalid values', () => {
  assert.equal(normalizeIntensity('MILD'), 'MILD');
  assert.equal(normalizeIntensity('SPICY'), 'SPICY');
  assert.equal(normalizeIntensity('EXTREME'), 'MEDIUM');
});

test('sanitizeRoastPayload trims text and clamps scores', () => {
  const result = sanitizeRoastPayload({
    roast: '  אחי, אפילו הקומפיילר שלך ביקש העברה.  ',
    burnScore: 140,
    playerPoints: 2,
  });
  assert.equal(result.roast, 'אחי, אפילו הקומפיילר שלך ביקש העברה.');
  assert.equal(result.burnScore, 100);
  assert.equal(result.playerPoints, 5);
});

test('sanitizeRoastPayload throws on empty roast text', () => {
  assert.throws(() => sanitizeRoastPayload({ roast: '   ', burnScore: 50, playerPoints: 10 }));
});

test('getCrowdReaction returns tiered Hebrew crowd text', () => {
  assert.equal(getCrowdReaction(0).tier, 'COLD');
  assert.equal(getCrowdReaction(20).tier, 'COLD');
  assert.equal(getCrowdReaction(55).tier, 'WARM');
  assert.equal(getCrowdReaction(78).tier, 'HOT');
  assert.equal(getCrowdReaction(95).tier, 'ON_FIRE');
});

test('calculateUpdatedScores advances round, total rounds, and high score monotonically', () => {
  const step = calculateUpdatedScores({
    currentScore: 20,
    highScore: 30,
    currentRound: 1,
    totalRoundsPlayed: 5,
    earnedPoints: 18,
  });
  assert.deepEqual(step, {
    nextScore: 38,
    nextHighScore: 38,
    nextRound: 2,
    nextTotalRounds: 6,
  });
});

test('pickRandomPrompt avoids repeating excluded prompt', () => {
  const excluded = 'אני מבשל מדהים, בעיקר חביתה עם אופי';
  const picked = pickRandomPrompt(excluded, () => 0);
  assert.notEqual(picked, excluded);
});

test('findSavedFavoriteId matches duplicate saved roasts', () => {
  const list: FavoriteRoast[] = [
    {
      id: 'fav-1',
      roastText: 'עקיצה',
      playerPrompt: 'משפט',
      burnScore: 80,
      playerPoints: 15,
      intensity: 'SPICY',
      createdAtMs: 100,
    },
  ];
  assert.equal(findSavedFavoriteId(list, 'עקיצה', 'משפט'), 'fav-1');
  assert.equal(findSavedFavoriteId(list, 'אחרת', 'משפט'), null);
});

test('sanitizePhotoUrl allows only https URLs', () => {
  assert.equal(sanitizePhotoUrl('https://lh3.googleusercontent.com/a/avatar'), 'https://lh3.googleusercontent.com/a/avatar');
  assert.equal(sanitizePhotoUrl('javascript:alert(1)'), '');
  assert.equal(sanitizePhotoUrl('http://insecure.example/pic.jpg'), '');
});
