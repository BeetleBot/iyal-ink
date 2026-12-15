const { test } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const wiki = 'https://github.com/BeetleBot/ActOne-Screenplay/wiki';
const read = (file) => readFileSync(path.join(root, file), 'utf8');

test('ActOne navigation and help links point directly to the wiki', () => {
  for (const file of ['index.html', 'downloads/index.html', 'support/index.html']) {
    const html = read(`actone/${file}`);
    const navigation = html.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/)[0];
    assert.ok(navigation.includes(`<a href="${wiki}">Documentation</a>`), file);
    assert.doesNotMatch(html, /href="(?:\.\.?\/|\/actone\/)docs(?:\/|")/);
    if (file !== 'index.html') {
      assert.equal(html.split(`href="${wiki}"`).length - 1, 2, file);
    }
  }
  for (const file of ['index.html', 'articles_data.js', 'articles_data.json']) {
    assert.equal(existsSync(path.join(root, 'actone/docs', file)), false, file);
  }
});

test('old documentation URLs redirect on both website hostnames', async () => {
  const source = read('functions/_middleware.js');
  const { onRequest } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
  for (const base of ['https://iyal.ink/actone', 'https://actone.iyal.ink', 'https://actone.iyal.ink/actone']) {
    for (const route of ['/docs', '/docs/', '/docs/index.html', '/docs/?ref=bookmark']) {
      const response = await onRequest({ request: new Request(base + route) });
      assert.equal(response.status, 301, base + route);
      assert.equal(response.headers.get('location'), wiki);
    }
  }

  const next = () => 'next';
  const rewritten = await onRequest({
    request: new Request('https://actone.iyal.ink/support/'),
    env: { ASSETS: { fetch: (url) => url.pathname } },
    next,
  });
  assert.equal(rewritten, '/actone/support/');
  assert.equal(await onRequest({ request: new Request('https://iyal.ink/actone/downloads/'), next }), 'next');
  assert.equal(await onRequest({ request: new Request('https://iyal.ink/actone/docs-example'), next }), 'next');
});
