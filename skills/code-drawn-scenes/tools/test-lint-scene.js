// Run: node --test tools/test-lint-scene.js
// A file that cannot be read or cannot run is a lint failure in words, never a stack trace and never a pass.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const lint = (file) => spawnSync(process.execPath, [path.join(__dirname, 'lint-scene.js'), file], { encoding: 'utf8' });

test('a file that is not there', () => {
  const r = lint(path.join(os.tmpdir(), 'no-such-scene-file.js'));
  assert.doesNotMatch(r.stderr, /\n\s+at /);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /cannot read/);
});

test('a file with a syntax error does not pass', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lint-scene-'));
  try {
    fs.writeFileSync(path.join(dir, 'syntax.js'), 'x(\n');
    const r = lint(path.join(dir, 'syntax.js'));
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /not valid JavaScript/);
    assert.doesNotMatch(r.stdout, /LINT PASS/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
