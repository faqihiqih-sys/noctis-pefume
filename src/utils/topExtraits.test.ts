import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TOP_EXTRAITS,
  clampExtraitIndex,
  getNextExtraitIndex,
  computeParallaxOffset,
  decodeScentFormula,
} from './topExtraits';

test('TOP_EXTRAITS contains 5 extraits ordered I to V with 01 to 05', () => {
  assert.equal(TOP_EXTRAITS.length, 5);
  assert.deepEqual(
    TOP_EXTRAITS.map((item) => item.roman),
    ['I', 'II', 'III', 'IV', 'V']
  );
  assert.deepEqual(
    TOP_EXTRAITS.map((item) => item.num),
    ['01', '02', '03', '04', '05']
  );
});

test('clampExtraitIndex clamps out-of-range and invalid values', () => {
  assert.equal(clampExtraitIndex(-3), 0);
  assert.equal(clampExtraitIndex(10), 4);
  assert.equal(clampExtraitIndex(2.8), 2);
  assert.equal(clampExtraitIndex(Number.NaN), 0);
});

test('getNextExtraitIndex steps cleanly without wrapping past bounds', () => {
  assert.equal(getNextExtraitIndex(0, 'prev'), 0);
  assert.equal(getNextExtraitIndex(0, 'next'), 1);
  assert.equal(getNextExtraitIndex(4, 'next'), 4);
  assert.equal(getNextExtraitIndex(4, 'prev'), 3);
});

test('computeParallaxOffset centers at 0 and scales smoothly at edges', () => {
  const bounds = { left: 100, top: 200, width: 400, height: 200 };
  assert.deepEqual(computeParallaxOffset(300, 300, bounds), { x: 0, y: 0 });
  assert.deepEqual(computeParallaxOffset(500, 400, bounds), { x: -7, y: -5 });
  assert.deepEqual(computeParallaxOffset(100, 200, bounds), { x: 7, y: 5 });
});

test('decodeScentFormula matches expected extrait based on noteFamily and mood', () => {
  const amber = decodeScentFormula('opulent', 'amber', 'velvet');
  assert.equal(amber.perfume.id, 'noctis-02');
  assert.match(amber.cipher, /^AU-\d{4}$/);

  const leather = decodeScentFormula('sovereign', 'leather', 'velvet');
  assert.equal(leather.perfume.id, 'noctis-03');

  const nuclear = decodeScentFormula('sovereign', 'oud', 'nuclear');
  assert.equal(nuclear.perfume.id, 'noctis-05');
});
