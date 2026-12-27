const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const downloads = fs.readFileSync(path.join(root, 'downloads/index.html'), 'utf8');

test('website release metadata and embedded badges agree on 0.9.0', () => {
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'version.json'), 'utf8')).version, '0.9.0');
  for (const file of ['index.html', 'downloads/index.html']) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(html, /data-version="badge">v0\.9\.0 Beta</);
  }
});

test('current release notes cover 0.9.0 and retain the previous release', () => {
  assert.match(downloads, /<details open>\s*<summary>v0\.9\.0/);
  assert.match(downloads, /<details>\s*<summary>v0\.8\.2/);
  for (const item of [
    'Screenplay Revision Tracking', 'Suggested Cuts &amp; Commit All',
    'Baselines &amp; Draft Recovery', 'Diff Viewer', 'Revision PDFs',
    'Rename Character &amp; Automatic Capitalization', 'Navigation &amp; Startup', 'Reliability',
  ]) {
    assert.ok(downloads.includes(item), `Missing release note: ${item}`);
  }
});
