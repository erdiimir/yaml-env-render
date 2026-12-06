import test from 'node:test';
import assert from 'node:assert/strict';

import { MissingEnvError, findPlaceholders, renderTemplate } from '../src/template.ts';

test('replaces values from env', () => {
  const result = renderTemplate('image: ${TAG}\n', {
    strict: true,
    env: { TAG: 'v1' },
  });
  assert.equal(result.output, 'image: v1\n');
  assert.deepEqual(result.used, ['TAG']);
  assert.deepEqual(result.missing, []);
});

test('uses fallback for absent value', () => {
  const result = renderTemplate('port: ${PORT:-8080}\n', {
    strict: true,
    env: {},
  });
  assert.equal(result.output, 'port: 8080\n');
});

test('uses fallback for empty value', () => {
  const result = renderTemplate('name: ${NAME:-guest}\n', {
    strict: true,
    env: { NAME: '' },
  });
  assert.equal(result.output, 'name: guest\n');
});

test('strict mode throws for missing key', () => {
  assert.throws(
    () => renderTemplate('image: ${TAG}\n', { strict: true, env: {} }),
    (error: unknown) => {
      assert.ok(error instanceof MissingEnvError);
      assert.deepEqual(error.names, ['TAG']);
      return true;
    },
  );
});

test('non-strict mode keeps missing placeholder', () => {
  const result = renderTemplate('image: ${TAG}\n', {
    strict: false,
    env: {},
  });
  assert.equal(result.output, 'image: ${TAG}\n');
  assert.deepEqual(result.missing, ['TAG']);
});

test('findPlaceholders lists unique names', () => {
  assert.deepEqual(findPlaceholders('${A} ${B} ${A:-x}'), ['A', 'B']);
});
