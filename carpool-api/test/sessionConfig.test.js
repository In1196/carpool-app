import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import { getSessionConfig } from '../sessionConfig.js';

const production = {
    NODE_ENV: 'production',
    SESSION_SECRET: 'a'.repeat(32),
    MONGODB_URI: 'mongodb://localhost:27017',
    CLIENT_URL: 'https://example.test',
    TRUST_PROXY_HOPS: '1'
};

test('rejects incomplete or unsafe production configuration', () => {
    assert.throws(() => getSessionConfig({ ...production, SESSION_SECRET: 'short' }), /SESSION_SECRET/);
    assert.throws(() => getSessionConfig({ ...production, MONGODB_URI: '' }), /MONGODB_URI/);
    assert.throws(() => getSessionConfig({ ...production, CLIENT_URL: 'http://example.test' }), /CLIENT_URL/);
    assert.throws(() => getSessionConfig({ ...production, TRUST_PROXY_HOPS: 'true' }), /TRUST_PROXY_HOPS/);
});

test('sessions survive a server replacement and production cookies are secure behind a proxy', async t => {
    const records = new Map();
    const collection = {
        async createIndex() {},
        async findOne(query) {
            const record = records.get(query._id);
            return record && record.expires > new Date() ? record : null;
        },
        async updateOne(query, update) {
            const previous = records.get(query._id);
            records.set(query._id, { ...previous, ...update.$set });
            return { upsertedCount: previous ? 0 : 1, matchedCount: previous ? 1 : 0 };
        }
    };
    const client = { db: () => ({ collection: () => collection }) };
    const { sessionOptions, trustProxyHops } = getSessionConfig(production);
    const servers = [];
    t.after(() => servers.forEach(server => server.close()));

    async function startServer() {
        const app = express();
        app.set('trust proxy', trustProxyHops);
        const store = MongoStore.create({ client, dbName: 'carpool' });
        app.use(session({ ...sessionOptions, store }));
        app.get('/login', (req, res) => {
            req.session.currentFamilyName = 'Family';
            res.end('logged in');
        });
        app.get('/session', (req, res) => res.send(req.session.currentFamilyName || 'logged out'));
        const server = await new Promise(resolve => {
            const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
        });
        servers.push(server);
        return `http://127.0.0.1:${server.address().port}`;
    }

    const first = await startServer();
    const login = await fetch(`${first}/login`, { headers: { 'x-forwarded-proto': 'https' } });
    const setCookie = login.headers.get('set-cookie');
    assert.match(setCookie, /;\s*HttpOnly/i);
    assert.match(setCookie, /;\s*Secure/i);
    assert.match(setCookie, /;\s*SameSite=Lax/i);
    const cookie = setCookie.split(';')[0];

    const second = await startServer();
    const response = await fetch(`${second}/session`, {
        headers: { cookie, 'x-forwarded-proto': 'https' }
    });
    assert.equal(await response.text(), 'Family');
});

test('local development can use cookies without HTTPS', async t => {
    const { sessionOptions } = getSessionConfig({ SESSION_SECRET: 'local-secret' });
    const app = express();
    app.use(session(sessionOptions));
    app.get('/', (req, res) => {
        req.session.currentFamilyName = 'Family';
        res.end();
    });
    const server = await new Promise(resolve => {
        const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    });
    t.after(() => server.close());
    const response = await fetch(`http://127.0.0.1:${server.address().port}/`);
    const cookie = response.headers.get('set-cookie');
    assert.match(cookie, /;\s*HttpOnly/i);
    assert.match(cookie, /;\s*SameSite=Lax/i);
    assert.doesNotMatch(cookie, /;\s*Secure/i);
});
