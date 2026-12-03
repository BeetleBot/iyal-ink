const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const downloads = fs.readFileSync(path.join(root, 'downloads/index.html'), 'utf8');

test('website release metadata and embedded badges agree on 0.7.1', () => {
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8')).version, '0.7.1');
  for (const file of ['index.html', 'downloads/index.html']) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(html, /data-version="badge">v0\.7\.1 Beta</);
  }
});

test('release notes show 0.7.1 without older release highlights', () => {
  assert.ok(downloads.includes('<summary>v0.7.1'));
  assert.doesNotMatch(downloads, /v0\.6\.\d|v0\.7\.0/);
  for (const item of [
    'Editor &amp; PDF Pagination Alignment',
    'PDF Orphan &amp; Widow Protection',
    'Faster Document Calculations &amp; Search',
    'Stability &amp; Switching Fixes',
  ]) {
    assert.ok(downloads.includes(item), `Missing release note: ${item}`);
  }
});
