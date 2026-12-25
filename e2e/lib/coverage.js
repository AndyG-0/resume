// Opt-in JavaScript coverage of script.js for the smoke suite (COVERAGE=1, Chromium only).
//
// The `jsCoverage` fixture in tests/fixtures.js saves each test's raw V8 coverage to coverage/raw/. The global
// teardown merges it into coverage/summary.json and coverage/summary.txt (coverage/ is gitignored). No dependencies:
// the V8 block ranges are turned into per-character counts here.
const fs = require('node:fs');
const path = require('node:path');

const ENABLED = process.env.COVERAGE === '1';
const OUT_DIR = path.join(__dirname, '..', 'coverage');
const RAW_DIR = path.join(OUT_DIR, 'raw');
const TARGET = '/script.js';

// True for the site's own script.js, whatever the base path or query string.
function isTarget(entry) {
  try {
    return new URL(entry.url).pathname.endsWith(TARGET);
  } catch {
    return false;
  }
}

// Execution count of every character. V8 ranges nest (a block inside its function, a function inside the script),
// so applying them outermost first lets each inner range overwrite its parent's count.
function charCounts(source, functions) {
  const ranges = functions.flatMap((fn) => fn.ranges);
  ranges.sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
  const counts = new Array(source.length).fill(0);
  for (const { startOffset, endOffset, count } of ranges)
    counts.fill(count, startOffset, Math.min(endOffset, source.length));
  return counts;
}

// Merge the entries of every test: a character is covered if any test ran it; function call counts add up.
function merge(entries) {
  const byUrl = new Map();
  for (const { url, source, functions } of entries) {
    let file = byUrl.get(url);
    if (!file) {
      file = { url, source, covered: new Array(source.length).fill(false), functions: new Map() };
      byUrl.set(url, file);
    }
    if (source !== file.source) throw new Error(`${url} changed while the suite ran; re-run it`);
    charCounts(source, functions).forEach((count, i) => {
      if (count > 0) file.covered[i] = true;
    });
    for (const fn of functions) {
      const { startOffset, endOffset, count } = fn.ranges[0];
      const key = `${startOffset}-${endOffset}`;
      const prev = file.functions.get(key);
      file.functions.set(key, {
        name: fn.functionName,
        startOffset,
        endOffset,
        count: (prev ? prev.count : 0) + count,
      });
    }
  }
  return [...byUrl.values()];
}

function position(source, offset) {
  const before = source.slice(0, offset).split('\n');
  return { line: before.length, column: before[before.length - 1].length + 1 };
}

function pct(covered, total) {
  return total ? Math.round((1000 * covered) / total) / 10 : 100;
}

// Turn [3, 4, 5, 9] into ['3-5', '9'].
function lineRanges(lines) {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    let j = i;
    while (j + 1 < lines.length && lines[j + 1] === lines[j] + 1) j++;
    out.push(i === j ? `${lines[i]}` : `${lines[i]}-${lines[j]}`);
    i = j;
  }
  return out;
}

// Byte, line and function coverage of one merged file. Whitespace is not counted; a line counts as covered if any of
// its code ran, and as a line at all only if it has code. The function spanning the whole script is left out.
function summarize({ url, source, covered, functions }) {
  const bytes = { covered: 0, total: 0 };
  const lines = { covered: 0, total: 0, uncovered: [] };
  let offset = 0;
  source.split('\n').forEach((text, index) => {
    let code = false;
    let ran = false;
    for (let i = 0; i < text.length; i++) {
      if (/\s/.test(text[i])) continue;
      code = true;
      bytes.total++;
      if (covered[offset + i]) {
        bytes.covered++;
        ran = true;
      }
    }
    if (code) {
      lines.total++;
      if (ran) lines.covered++;
      else lines.uncovered.push(index + 1);
    }
    offset += text.length + 1;
  });

  const fns = [...functions.values()]
    .filter((fn) => !(fn.startOffset === 0 && fn.endOffset >= source.length))
    .sort((a, b) => a.startOffset - b.startOffset);
  const uncoveredFns = fns
    .filter((fn) => fn.count === 0)
    .map((fn) => ({ name: fn.name || '(anonymous)', ...position(source, fn.startOffset) }));

  return {
    url,
    bytes: { ...bytes, pct: pct(bytes.covered, bytes.total) },
    lines: {
      covered: lines.covered,
      total: lines.total,
      pct: pct(lines.covered, lines.total),
      uncovered: lineRanges(lines.uncovered),
    },
    functions: {
      covered: fns.length - uncoveredFns.length,
      total: fns.length,
      pct: pct(fns.length - uncoveredFns.length, fns.length),
      uncovered: uncoveredFns,
    },
  };
}

function format(summary) {
  const row = (label, { covered, total, pct: p }) =>
    `  ${label.padEnd(10)} ${`${covered}/${total}`.padStart(11)}  ${p}%`;
  const out = [
    `JS coverage of ${summary.url}`,
    row('bytes', summary.bytes),
    row('lines', summary.lines),
    row('functions', summary.functions),
  ];
  if (summary.functions.uncovered.length)
    out.push(
      `  functions never called: ${summary.functions.uncovered.map((f) => `${f.name} (${f.line}:${f.column})`).join(', ')}`,
    );
  if (summary.lines.uncovered.length) out.push(`  lines never run: ${summary.lines.uncovered.join(', ')}`);
  return out.join('\n');
}

// Called by the fixture after each test. Playwright leaves `source` out where it has none; nothing to measure then.
function saveRaw(name, entries) {
  fs.mkdirSync(RAW_DIR, { recursive: true });
  const kept = entries
    .filter((e) => isTarget(e) && typeof e.source === 'string')
    .map(({ url, source, functions }) => ({ url, source, functions }));
  fs.writeFileSync(path.join(RAW_DIR, `${name}.json`), JSON.stringify(kept));
}

// Called by global setup, so an earlier run's data is not mixed in.
function reset() {
  fs.rmSync(RAW_DIR, { recursive: true, force: true });
}

// Called by global teardown: merge every test's raw data, write the summary files and return the text summary.
function writeReport() {
  const files = fs.existsSync(RAW_DIR) ? fs.readdirSync(RAW_DIR).filter((f) => f.endsWith('.json')) : [];
  const entries = files.flatMap((f) => JSON.parse(fs.readFileSync(path.join(RAW_DIR, f), 'utf8')));
  if (!entries.length) return `No coverage of ${TARGET} was collected: no test loaded it in Chromium.`;
  const summaries = merge(entries).map(summarize);
  const text = summaries.map(format).join('\n\n') + '\n';
  fs.writeFileSync(path.join(OUT_DIR, 'summary.json'), JSON.stringify(summaries, null, 2) + '\n');
  fs.writeFileSync(path.join(OUT_DIR, 'summary.txt'), text);
  return text;
}

module.exports = { ENABLED, isTarget, charCounts, merge, summarize, format, saveRaw, reset, writeReport };
