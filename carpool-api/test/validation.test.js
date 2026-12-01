import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import bcrypt from 'bcrypt';
import { ObjectId } from 'mongodb';
import Authentication from '../routes/authentication.js';
import Messages from '../routes/messages.js';
import { errorHandler } from '../errorHandler.js';

test('validates requests before querying, saving, or broadcasting', async t => {
    const saved = [];
    const sent = [];
    let queries = 0;
    const id = new ObjectId();
    const collection = {
        async findOne() {
            queries++;
            return null;
        },
        async insertOne(document) {
            if (document.carpoolName === 'Duplicate') {
                const error = new Error('database details');
                error.code = 11000;
                throw error;
            }
            if (document.carpoolName === 'Unacknowledged') {
                return { acknowledged: false };
            }
            saved.push(document);
            return { insertedId: id, acknowledged: true };
        },
        async updateOne(query, update) {
            saved.push(update.$push.messages);
            return { matchedCount: 1 };
        }
    };
    const app = express();
    app.use(express.json());
    app.use((req, res, next) => {
        req.database = { collection: () => collection };
        req.session = { currentFamilyName: 'Family', carpoolId: id.toString() };
        req.io = { to: () => ({ emit: (name, message) => sent.push(message) }) };
        next();
    });
    app.use('/', Authentication);
    app.use('/messages', Messages);
    app.use(errorHandler);
    const server = await new Promise(resolve => {
        const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    });
    t.after(() => server.close());
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    async function post(path, body) {
        return fetch(`${baseUrl}${path}`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body)
        });
    }

    for (const body of [
        { carpoolName: { $ne: null }, currentFamilyName: 'Family', password: 'password' },
        { carpoolName: 'A', currentFamilyName: ' ', password: 'password' },
        { carpoolName: 'A', currentFamilyName: 'Family', password: 'é'.repeat(37) }
    ]) {
        assert.equal((await post('/login', body)).status, 400);
    }
    assert.equal(queries, 0);

    const registration = {
        carpoolName: 'Carpool',
        password: 'password',
        description: '',
        families: [{ familyName: 'Family', familyAddress: '123 Example Street', injected: true }],
        destinationAddress: '456 Example Street',
        carpoolDates: ['2026-11-24T12:00:00.000Z'],
        messages: [{ body: 'forged' }]
    };
    for (const changes of [
        { carpoolName: { $ne: null } },
        { carpoolName: 'x'.repeat(101) },
        { password: 'é'.repeat(37) },
        { description: { invalid: true } },
        { description: 'x'.repeat(501) },
        { families: [] },
        { families: Array(21).fill(registration.families[0]) },
        { families: [{ familyName: 'Family', familyAddress: {} }] },
        { destinationAddress: '  ' },
        { destinationAddress: 'x'.repeat(251) },
        { carpoolDates: null },
        { carpoolDates: ['2026-02-30'] },
        { carpoolDates: Array(501).fill(registration.carpoolDates[0]) }
    ]) {
        const response = await post('/register', { ...registration, ...changes });
        assert.equal(response.status, 400, JSON.stringify(changes));
        assert.ok(await response.text());
    }
    assert.equal(saved.length, 0);

    const registered = await post('/register', registration);
    assert.equal(registered.status, 201);
    assert.equal(await bcrypt.compare('password', saved[0].password), true);
    assert.deepEqual(saved[0].messages, []);
    assert.deepEqual(saved[0].families, [{ familyName: 'Family', familyAddress: '123 Example Street' }]);
    assert.equal(saved[0].schedule[0].driver.familyName, 'Family');
    const duplicate = await post('/register', { ...registration, carpoolName: 'Duplicate' });
    assert.equal(duplicate.status, 409);
    assert.equal(await duplicate.text(), 'Carpool name is already taken. Please try a different one.');
    const unacknowledged = await post('/register', { ...registration, carpoolName: 'Unacknowledged' });
    assert.equal(unacknowledged.status, 500);
    assert.equal(await unacknowledged.text(), 'Something went wrong. Please try again later.');

    const boundary = await post('/register', {
        ...registration,
        carpoolName: 'x'.repeat(100),
        password: 'é'.repeat(36),
        description: 'x'.repeat(500),
        families: Array(20).fill(registration.families[0]),
        destinationAddress: 'x'.repeat(250),
        carpoolDates: Array(500).fill(registration.carpoolDates[0])
    });
    assert.equal(boundary.status, 201);
    assert.equal(saved[1].schedule.length, 500);
    assert.equal(await bcrypt.compare('é'.repeat(36), saved[1].password), true);

    for (const body of [{ body: '   ' }, { body: {} }, { body: 'x'.repeat(2001) }]) {
        assert.equal((await post('/messages', body)).status, 400);
    }
    assert.equal(saved.length, 2);
    assert.equal(sent.length, 0);

    const response = await post('/messages', { body: ' hello ', author: 'forged', extra: 'ignored' });
    assert.equal(response.status, 201);
    const message = await response.json();
    assert.equal(message.body, 'hello');
    assert.equal(message.author, 'Family');
    assert.equal(message.extra, undefined);
    assert.deepEqual(sent[0], saved[2]);
    const longest = await post('/messages', { body: 'x'.repeat(2000) });
    assert.equal(longest.status, 201);
    assert.equal((await longest.json()).body.length, 2000);
});
