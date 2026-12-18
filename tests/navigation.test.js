import assert from 'node:assert/strict';
import test from 'node:test';
import { clampPageIndex, resolveHashTarget } from '../src/modules/navigation.js';
import { formatDuration, formatPageCounter } from '../src/utils/dom.js';

test('clampPageIndex constrains indices within valid section bounds', () => {
  assert.equal(clampPageIndex(-3, 4), 0);
  assert.equal(clampPageIndex(0, 4), 0);
  assert.equal(clampPageIndex(2, 4), 2);
  assert.equal(clampPageIndex(99, 4), 3);
  assert.equal(clampPageIndex(2, 0), 0);
});

test('resolveHashTarget resolves direct section hashes and nested anchors', () => {
  const sections = ['cover', 'contents', 'livescribe', 'contact'];
  const findContainingPage = (anchorId) => (anchorId === 'ls-audio' ? 2 : -1);

  assert.deepEqual(resolveHashTarget('', sections, findContainingPage), {
    pageIndex: 0,
    subTargetId: null,
  });
  assert.deepEqual(resolveHashTarget('#LiveScribe', sections, findContainingPage), {
    pageIndex: 2,
    subTargetId: null,
  });
  assert.deepEqual(resolveHashTarget('#ls-audio', sections, findContainingPage), {
    pageIndex: 2,
    subTargetId: 'ls-audio',
  });
  assert.equal(resolveHashTarget('#unknown-anchor', sections, findContainingPage), null);
});

test('formatPageCounter pads single digits and scales past 9 pages', () => {
  assert.equal(formatPageCounter(0, 4), '01 / 04');
  assert.equal(formatPageCounter(3, 4), '04 / 04');
  assert.equal(formatPageCounter(9, 12), '10 / 12');
  assert.equal(formatPageCounter(99, 4), '04 / 04');
});

test('formatDuration formats seconds as MM:SS with safe fallbacks', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(35), '00:35');
  assert.equal(formatDuration(125), '02:05');
  assert.equal(formatDuration(Number.NaN), '00:00');
  assert.equal(formatDuration(-5), '00:00');
});
