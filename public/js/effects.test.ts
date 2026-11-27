import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AURORA_TOUCH_COLORS,
  parseSoundPreference,
  pickAuroraColor,
} from './effects.js';

test('parseSoundPreference defaults to enabled unless explicitly off', () => {
  assert.equal(parseSoundPreference(null), true);
  assert.equal(parseSoundPreference('on'), true);
  assert.equal(parseSoundPreference('off'), false);
  assert.equal(parseSoundPreference('false'), false);
  assert.equal(parseSoundPreference('0'), false);
});

test('pickAuroraColor cycles cleanly across violet, cyan, blue, and pink', () => {
  assert.equal(AURORA_TOUCH_COLORS.length, 4);
  assert.equal(pickAuroraColor(0).name, 'violet');
  assert.equal(pickAuroraColor(1).name, 'cyan');
  assert.equal(pickAuroraColor(2).name, 'blue');
  assert.equal(pickAuroraColor(3).name, 'pink');
  assert.equal(pickAuroraColor(4).name, 'violet');
  assert.equal(pickAuroraColor(-3).name, 'pink');
});
