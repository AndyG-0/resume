'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { buildDate, sitemapXml, writeSeoFiles } = require('./seo-files');

// The old deploy.yml heredoc shipped `<lastmod>$(date +%Y-%m-%d)</lastmod>` literally.
test('sitemap lastmod is a real date, not shell text', () => {
  const xml = sitemapXml(buildDate({}, new Date('2026-12-23T23:59:00Z')));
  assert.match(xml, /<lastmod>2026-12-23<\/lastmod>/);
  assert.doesNotMatch(xml, /\$\(/);
});

test('SOURCE_DATE_EPOCH pins lastmod', () => {
  assert.strictEqual(buildDate({ SOURCE_DATE_EPOCH: '1798156800' }), '2026-12-25');
  assert.throws(() => buildDate({ SOURCE_DATE_EPOCH: '2026-12-25' }), /whole seconds/);
});

test('writes robots.txt and sitemap.xml into the output folder', () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'seo-')), 'dist');
  writeSeoFiles(dir, '2026-01-02');
  assert.strictEqual(
    fs.readFileSync(path.join(dir, 'robots.txt'), 'utf8'),
    'User-agent: *\nAllow: /\nSitemap: https://AndyG-0.github.io/resume/sitemap.xml\n',
  );
  const xml = fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8');
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n/);
  assert.match(xml, /<loc>https:\/\/AndyG-0.github.io\/resume\/<\/loc>/);
  assert.match(xml, /<lastmod>2026-01-02<\/lastmod>/);
});
