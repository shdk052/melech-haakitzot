import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getStageRank,
  getStreakLabel,
  normalizePersona,
  updateHotStreak,
} from './stageExtras';

test('normalizePersona accepts known ids and defaults to CLASSIC', () => {
  assert.equal(normalizePersona('AUNT'), 'AUNT');
  assert.equal(normalizePersona('TECH_BRO'), 'TECH_BRO');
  assert.equal(normalizePersona('COMMANDER'), 'COMMANDER');
  assert.equal(normalizePersona('UNKNOWN'), 'CLASSIC');
});

test('getStageRank progresses accurately across score thresholds', () => {
  const start = getStageRank(0);
  assert.equal(start.title, 'אורח בשורה האחרונה');
  assert.equal(start.nextThreshold, 25);
  assert.equal(start.progress, 0);

  const mid = getStageRank(60);
  assert.equal(mid.title, 'חביב הקהל');
  assert.equal(mid.nextThreshold, 110);

  const legend = getStageRank(250);
  assert.equal(legend.title, 'אגדת המועדון');
  assert.equal(legend.nextThreshold, null);
  assert.equal(legend.progress, 1);
});

test('updateHotStreak increments on burn >= 65 and resets below 65', () => {
  assert.equal(updateHotStreak(0, 70), 1);
  assert.equal(updateHotStreak(2, 92), 3);
  assert.equal(updateHotStreak(3, 64), 0);
});

test('getStreakLabel returns null below 2 and escalates above', () => {
  assert.equal(getStreakLabel(0), null);
  assert.equal(getStreakLabel(1), null);
  assert.equal(getStreakLabel(2), 'רצף חם ×2');
  assert.equal(getStreakLabel(3), 'לוהט על הבמה ×3');
  assert.equal(getStreakLabel(5), 'בלתי עציר ×5');
});
