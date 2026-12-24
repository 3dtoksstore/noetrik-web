import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const api = require('../assets/cubes-game.js');
const vectorsPath = new URL('./cube_challenge_vectors.json', import.meta.url);
const vectors = JSON.parse(fs.readFileSync(vectorsPath, 'utf8'));

assert.equal(vectors.length, 20, `Expected 20 fixture codes, got ${vectors.length}`);

let towerCount = 0;
for (const entry of vectors) {
  const upper = api.generateRounds(entry.code).map((r) => ({
    heights: r.heights,
    materials: r.materials,
    total: r.total,
    choices: r.choices,
  }));
  const lower = api.generateRounds(entry.code.toLowerCase()).map((r) => ({
    heights: r.heights,
    materials: r.materials,
    total: r.total,
    choices: r.choices,
  }));

  assert.deepStrictEqual(upper, entry.rounds, `Mismatch (upper) for ${entry.code}`);
  assert.deepStrictEqual(lower, entry.rounds, `Mismatch (lower) for ${entry.code}`);
  towerCount += upper.length;
}

assert.equal(towerCount, 60, `Expected 60 towers, got ${towerCount}`);
console.log(`WEB_CUBES_PARITY_OK: ${vectors.length} codes / ${towerCount} towers`);
