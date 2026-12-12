'use strict';

const { randomInt } = require('node:crypto');

/**
 * Cryptographically-shuffled Fisher-Yates sample. Returns a new array and does
 * not mutate the input.
 */
function sample(items, count) {
  const copy = [...items];
  const limit = Math.min(Math.max(0, Math.floor(count)), copy.length);

  for (let index = 0; index < limit; index += 1) {
    const swapIndex = randomInt(index, copy.length);
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy.slice(0, limit);
}

module.exports = { sample };
