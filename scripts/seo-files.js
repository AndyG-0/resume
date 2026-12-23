#!/usr/bin/env node
// Writes robots.txt and sitemap.xml into the build folder (default: dist/). Part of `npm run build`.
//
// <lastmod> is the build date in UTC. Set SOURCE_DATE_EPOCH (seconds since 1970, the reproducible-builds
// convention) to pin it, e.g. SOURCE_DATE_EPOCH=$(git log -1 --format=%ct).
'use strict';

const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://AndyG-0.github.io/resume/';

function buildDate(env = process.env, now = new Date()) {
  const epoch = env.SOURCE_DATE_EPOCH;
  if (epoch === undefined || epoch === '') return now.toISOString().slice(0, 10);
  if (!/^\d+$/.test(epoch)) throw new Error(`SOURCE_DATE_EPOCH must be whole seconds, got "${epoch}"`);
  return new Date(Number(epoch) * 1000).toISOString().slice(0, 10);
}

function robotsTxt(siteUrl = SITE_URL) {
  return `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`;
}

function sitemapXml(lastmod, siteUrl = SITE_URL) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${siteUrl}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    '    <changefreq>monthly</changefreq>',
    '    <priority>1.0</priority>',
    '  </url>',
    '</urlset>',
    '',
  ].join('\n');
}

function writeSeoFiles(outDir, lastmod = buildDate()) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'robots.txt'), robotsTxt());
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml(lastmod));
}

module.exports = { buildDate, robotsTxt, sitemapXml, writeSeoFiles };

if (require.main === module) {
  writeSeoFiles(process.argv[2] || 'dist');
}
