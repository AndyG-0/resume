'use strict';

// edge.yml's test job runs the checks in the Dockerfile's Node image. Dependabot bumps the digest in the
// Dockerfile but not the `docker run` line in the workflow, so this test fails until both name the same image.

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const NODE_IMAGE = /node:[\w.-]+@sha256:[0-9a-f]{64}/g;

/** @param {string} file */
function nodeImages(file) {
  return fs.readFileSync(path.join(root, file), 'utf8').match(NODE_IMAGE) ?? [];
}

test("edge.yml runs the checks in the Dockerfile's pinned Node image", () => {
  const fromDockerfile = nodeImages('Dockerfile');
  const fromWorkflow = nodeImages('.github/workflows/edge.yml');
  assert.strictEqual(fromDockerfile.length, 1, 'Dockerfile should pin exactly one node image by digest');
  assert.ok(fromWorkflow.length > 0, 'edge.yml should pin a node image by digest');
  for (const image of fromWorkflow) {
    assert.strictEqual(image, fromDockerfile[0]);
  }
});
