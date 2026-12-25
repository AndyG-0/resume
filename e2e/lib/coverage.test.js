// Unit tests for the coverage summary (run by the root `npm test`; Playwright only looks in e2e/tests/).
const test = require('node:test');
const assert = require('node:assert/strict');
const { isTarget, charCounts, merge, summarize, format } = require('./coverage');

const SCRIPT_URL = 'http://127.0.0.1:8000/script.js';
const SOURCE = 'function a() {\n  return 1;\n}\nfunction b() {\n  return 2;\n}\na();\n';

// Mimics what page.coverage.stopJSCoverage() returns: the whole script, then one range per function.
function entry(countA, countB) {
  const fn = (name, count) => {
    const startOffset = SOURCE.indexOf(`function ${name}`);
    const endOffset = SOURCE.indexOf('}', startOffset) + 1;
    return { functionName: name, isBlockCoverage: true, ranges: [{ startOffset, endOffset, count }] };
  };
  return {
    url: SCRIPT_URL,
    source: SOURCE,
    functions: [
      { functionName: '', isBlockCoverage: true, ranges: [{ startOffset: 0, endOffset: SOURCE.length, count: 1 }] },
      fn('a', countA),
      fn('b', countB),
    ],
  };
}

test('only the site script.js is a target', () => {
  assert.equal(isTarget({ url: SCRIPT_URL }), true);
  assert.equal(isTarget({ url: 'https://example.com/resume/script.js?v=2' }), true);
  assert.equal(isTarget({ url: 'http://127.0.0.1:8000/myscript.js' }), false);
  assert.equal(isTarget({ url: '' }), false);
});

test('inner ranges override their parent, whatever order V8 lists them in', () => {
  const functions = [
    { ranges: [{ startOffset: 3, endOffset: 6, count: 0 }] },
    { ranges: [{ startOffset: 0, endOffset: 10, count: 2 }] },
  ];
  assert.deepEqual(charCounts('abcdefghij', functions), [2, 2, 2, 0, 0, 0, 2, 2, 2, 2]);
});

test('a function no test called shows up as uncovered', () => {
  const [summary] = merge([entry(1, 0)]).map(summarize);
  assert.equal(summary.url, SCRIPT_URL);
  // Non-whitespace characters: 21 in each function, 4 in "a();".
  assert.deepEqual(summary.bytes, { covered: 25, total: 46, pct: 54.3 });
  assert.deepEqual(summary.lines, { covered: 4, total: 7, pct: 57.1, uncovered: ['4-6'] });
  assert.deepEqual(summary.functions, {
    covered: 1,
    total: 2,
    pct: 50,
    uncovered: [{ name: 'b', line: 4, column: 1 }],
  });
  const text = format(summary);
  assert.match(text, /functions never called: b \(4:1\)/);
  assert.match(text, /lines never run: 4-6/);
});

test('coverage from several tests adds up', () => {
  const [summary] = merge([entry(1, 0), entry(0, 1)]).map(summarize);
  assert.deepEqual(summary.bytes, { covered: 46, total: 46, pct: 100 });
  assert.deepEqual(summary.lines.uncovered, []);
  assert.deepEqual(summary.functions.uncovered, []);
  assert.doesNotMatch(format(summary), /never/);
});

test('a script that changed during the run is an error, not a wrong number', () => {
  const changed = { ...entry(1, 1), source: SOURCE + '\n' };
  assert.throws(() => merge([entry(1, 1), changed]), /changed while the suite ran/);
});
