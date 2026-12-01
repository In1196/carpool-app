import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { errorHandler } from '../errorHandler.js';

test('returns safe error messages while logging unexpected errors', async t => {
    const app = express();
    app.use(express.json({ limit: '1kb' }));
    app.post('/json', (req, res) => res.sendStatus(204));
    app.get('/failure', () => { throw new Error('sensitive database detail'); });
    app.get('/denied', (req, res, next) => {
        const error = new Error('sensitive authentication detail');
        error.statusCode = 401;
        next(error);
    });
    app.use((req, res, next) => {
        const error = new Error('not found');
        error.statusCode = 404;
        next(error);
    });
    app.use(errorHandler);

    const server = await new Promise(resolve => {
        const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    });
    const originalError = console.error;
    const logs = [];
    console.error = (...args) => logs.push(args.join(' '));
    t.after(() => {
        console.error = originalError;
        server.close();
    });
    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    const failure = await fetch(`${baseUrl}/failure`);
    assert.equal(failure.status, 500);
    assert.equal(await failure.text(), 'Something went wrong. Please try again later.');
    assert.equal(logs.length, 1);
    assert.match(logs[0], /Unexpected API error/);
    assert.doesNotMatch(logs[0], /sensitive database detail/);

    const denied = await fetch(`${baseUrl}/denied`);
    assert.equal(denied.status, 401);
    assert.equal(await denied.text(), 'Please log in to continue.');

    const invalid = await fetch(`${baseUrl}/json`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{"password":"sensitive input'
    });
    assert.equal(invalid.status, 400);
    assert.equal(await invalid.text(), 'Invalid request.');

    const tooLarge = await fetch(`${baseUrl}/json`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: 'x'.repeat(2000) })
    });
    assert.equal(tooLarge.status, 413);
    assert.equal(await tooLarge.text(), 'Request is too large.');

    const missing = await fetch(`${baseUrl}/missing`);
    assert.equal(missing.status, 404);
    assert.equal(await missing.text(), 'Not found.');
    assert.equal(logs.length, 1);
});
