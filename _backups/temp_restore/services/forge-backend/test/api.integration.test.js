const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const request = require('supertest');

const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'forge-backend-test-'));
fs.writeFileSync(path.join(fixtureRoot, 'hello.txt'), 'world', 'utf8');

process.env.FORGE_ALLOWED_BASE_DIRS = fixtureRoot;

const { app } = require('../server');

test('security: rejects traversal in read-file', async () => {
    const response = await request(app)
        .post('/api/read-file')
        .send({ rootPath: fixtureRoot, filePath: '../secret.txt' });

    assert.equal(response.status, 400);
    assert.match(response.body.error, /forbidden traversal|escapes root/i);
});

test('security: rejects outside allowed root on scan', async () => {
    const response = await request(app)
        .post('/api/scan')
        .send({ projectPath: path.resolve(fixtureRoot, '..') });

    assert.equal(response.status, 403);
    assert.match(response.body.error, /outside allowed directories/i);
});

test('security: allows safe read within root', async () => {
    const response = await request(app)
        .post('/api/read-file')
        .send({ rootPath: fixtureRoot, filePath: 'hello.txt' });

    assert.equal(response.status, 200);
    assert.equal(response.body.content, 'world');
});

test('stage1: /api/generate requires projectName', async () => {
    const response = await request(app)
        .post('/api/generate')
        .send({
            prompt: 'build me a todo app',
            targetEngine: 'vanilla-web',
            isComplex: false
        });

    assert.equal(response.status, 400);
    assert.match(response.body.error, /projectName is required/i);
});

test('stage1: /api/generate requires targetEngine', async () => {
    const response = await request(app)
        .post('/api/generate')
        .send({
            prompt: 'build me a todo app',
            projectName: 'todo',
            isComplex: false
        });

    assert.equal(response.status, 400);
    assert.match(response.body.error, /targetEngine is required/i);
});

test('stage2: /api/build rejects when nucleus artifacts are missing', async () => {
    const response = await request(app)
        .post('/api/build')
        .send({
            projectPath: fixtureRoot,
            projectName: 'demo',
            prompt: 'build now'
        });

    assert.equal(response.status, 400);
    assert.match(response.body.error, /Stage 1 incomplete/i);
    assert.ok(Array.isArray(response.body.missingArtifacts));
    assert.ok(response.body.missingArtifacts.length > 0);
});
