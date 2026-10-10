import assert from 'node:assert/strict';
import test from 'node:test';
import { nameInitial } from '../public/initials.js';

test('avatar initials preserve complete valid Unicode names', () => {
  for (const [name, expected] of [['🦊 Fox', '🦊'], ['👩🏽‍💻 Priya', '👩🏽‍💻'], ['e\u0301lodie', 'E\u0301'], ['王秀英', '王'], ['نور الهدى', 'ن'], ['Jo', 'J']]) {
    assert.equal(nameInitial(name), expected);
  }
});
test('missing decorative initials have a safe fallback', () => {
  assert.equal(nameInitial('   '), '?');
  assert.equal(nameInitial(null), '?');
});
