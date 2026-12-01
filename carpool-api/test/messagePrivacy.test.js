import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import session from 'express-session';
import bcrypt from 'bcrypt';
import { ObjectId } from 'mongodb';
import { Server } from 'socket.io';
import { io as connectClient } from 'socket.io-client';
import Authentication from '../routes/authentication.js';
import Messages from '../routes/messages.js';
import { configureSocketAuthentication } from '../socketAuthentication.js';

test('live messages require a session and stay within the carpool', async t => {
    const app = express();
    const server = http.createServer(app);
    const io = new Server(server);
    const sessionMiddleware = session({
        secret: 'integration-test-secret',
        resave: false,
        saveUninitialized: false,
        cookie: { maxAge: 60000 }
    });
    const password = await bcrypt.hash('password', 4);
    const carpools = ['A', 'B'].map(name => ({
        _id: new ObjectId(),
        carpoolName: name,
        password,
        families: [{ familyName: 'Family' }],
        schedule: [],
        messages: []
    }));
    const collection = {
        async findOne(query) {
            return carpools.find(carpool => query.carpoolName
                ? carpool.carpoolName === query.carpoolName
                : carpool._id.equals(query._id));
        },
        async updateOne(query, update) {
            const carpool = carpools.find(item => item._id.equals(query._id));
            if (!carpool) return { matchedCount: 0 };
            carpool.messages.push(update.$push.messages);
            return { matchedCount: 1 };
        }
    };

    app.use(sessionMiddleware);
    configureSocketAuthentication(io, sessionMiddleware);
    app.use(express.json());
    app.use((req, res, next) => {
        req.database = { collection: () => collection };
        req.io = io;
        next();
    });
    app.post('/test/short-session', (req, res) => {
        req.session.currentFamilyName = 'Family';
        req.session.carpoolId = carpools[0]._id.toString();
        req.session.cookie.maxAge = 1000;
        res.sendStatus(204);
    });
    app.use('/', Authentication);
    app.use('/messages', Messages);
    app.use((err, req, res, next) => res.status(500).send(err.message));

    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const clients = [];
    t.after(async () => {
        clients.forEach(client => client.disconnect());
        await new Promise(resolve => io.close(resolve));
    });

    async function login(name, cookie) {
        const response = await fetch(`${baseUrl}/login`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
            body: JSON.stringify({ carpoolName: name, currentFamilyName: 'Family', password: 'password' })
        });
        assert.equal(response.status, 204);
        return response.headers.get('set-cookie').split(';')[0];
    }

    function connect(cookie) {
        const client = connectClient(baseUrl, {
            extraHeaders: cookie ? { cookie } : {},
            reconnection: false,
            timeout: 2000
        });
        clients.push(client);
        return client;
    }

    function event(client, name) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error(`Timed out waiting for ${name}`)), 3000);
            client.once(name, (...args) => {
                clearTimeout(timer);
                resolve(args);
            });
        });
    }

    const unauthorized = connect();
    const [error] = await event(unauthorized, 'connect_error');
    assert.match(error.message, /Authentication required/);

    const cookieA = await login('A');
    const cookieB = await login('B');
    const a = connect(cookieA);
    const a2 = connect(cookieA);
    const b = connect(cookieB);
    await Promise.all([event(a, 'connect'), event(a2, 'connect'), event(b, 'connect')]);

    const messageA = event(a, 'newMessage');
    const messageA2 = event(a2, 'newMessage');
    let bReceived = false;
    b.on('newMessage', () => { bReceived = true; });
    const response = await fetch(`${baseUrl}/messages`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: cookieA },
        body: JSON.stringify({ body: 'Private message' })
    });
    assert.equal(response.status, 201);
    assert.equal((await messageA)[0].body, 'Private message');
    assert.equal((await messageA2)[0].body, 'Private message');
    await new Promise(resolve => setTimeout(resolve, 200));
    assert.equal(bReceived, false);

    const aDisconnected = event(a, 'disconnect');
    const a2Disconnected = event(a2, 'disconnect');
    const logout = await fetch(`${baseUrl}/logout`, { method: 'POST', headers: { cookie: cookieA } });
    assert.equal(logout.status, 204);
    await Promise.all([aDisconnected, a2Disconnected]);
    const loggedOut = connect(cookieA);
    const [logoutError] = await event(loggedOut, 'connect_error');
    assert.match(logoutError.message, /Authentication required/);

    const bDisconnected = event(b, 'disconnect');
    await login('A', cookieB);
    await bDisconnected;

    const shortSession = await fetch(`${baseUrl}/test/short-session`, { method: 'POST' });
    const shortCookie = shortSession.headers.get('set-cookie').split(';')[0];
    const expiring = connect(shortCookie);
    await event(expiring, 'connect');
    await event(expiring, 'disconnect');
    await new Promise(resolve => setTimeout(resolve, 1200));
    const expired = connect(shortCookie);
    const [expiryError] = await event(expired, 'connect_error');
    assert.match(expiryError.message, /Authentication required/);
});
