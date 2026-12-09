import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { parseCli, run } from '../src/cli.ts';

test('parses strict and env override', () => {
  const options = parseCli(['deploy.yml', '--strict', '--env', 'TAG=v2']);
  assert.equal(options.file, 'deploy.yml');
  assert.equal(options.strict, true);
  assert.deepEqual(options.overrides, { TAG: 'v2' });
});

test('rejects unknown option', () => {
  assert.throws(() => parseCli(['--nope', 'deploy.yml']), /unknown option/);
});

test('renders a file with override', () => {
  const dir = mkdtempSync(join(tmpdir(), 'yamlgen-'));
  const file = join(dir, 'deploy.yml');
  try {
    writeFileSync(file, 'image: ${TAG}\n');
    assert.equal(run([file, '--env', 'TAG=v3'], {}), 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('strict missing key exits 1', () => {
  const dir = mkdtempSync(join(tmpdir(), 'yamlgen-'));
  const file = join(dir, 'deploy.yml');
  try {
    writeFileSync(file, 'image: ${TAG}\n');
    assert.equal(run([file, '--strict'], {}), 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
