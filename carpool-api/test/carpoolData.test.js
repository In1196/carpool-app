import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import { ObjectId } from 'mongodb';
import Routes from '../routes/routes.js';
import Schedule from '../routes/schedule.js';
import Authentication from '../routes/authentication.js';

test('routes and schedule read current carpool data from the database', async t => {
    const id = new ObjectId();
    const carpool = {
        _id: id,
        families: [{ familyName: 'Updated family' }],
        destinationAddress: 'Updated destination',
        carpoolDates: ['2026-12-01'],
        schedule: [{ date: '2026-12-01', driver: 'Updated family' }]
    };
    let result = carpool;
    const app = express();
    app.use((req, res, next) => {
        req.session = req.headers.authorization ? {
            currentFamilyName: 'Family',
            carpoolId: id.toString(),
            families: [{ familyName: 'Old family' }],
            destinationAddress: 'Old destination',
            carpoolDates: [],
            schedule: []
        } : {};
        req.database = { collection: name => {
            assert.equal(name, 'carpoolList');
            return { findOne: async query => {
                assert.ok(query._id.equals(id));
                return result;
            } };
        } };
        next();
    });

    app.use('/routes', Routes);
    app.use('/schedule', Schedule);
    app.use((err, req, res, next) => res.status(err.statusCode || 500).send(err.message));

    const server = http.createServer(app);
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const headers = { authorization: 'test' };

    const routes = await fetch(`${baseUrl}/routes`, { headers });
    assert.equal(routes.status, 200);
    assert.deepEqual(await routes.json(), {
        destinationAddress: carpool.destinationAddress,
        families: carpool.families,
        currentFamilyName: 'Family'
    });

    const schedule = await fetch(`${baseUrl}/schedule`, { headers });
    assert.equal(schedule.status, 200);
    assert.deepEqual(await schedule.json(), {
        families: carpool.families,
        currentFamilyName: 'Family',
        carpoolDates: carpool.carpoolDates,
        schedule: carpool.schedule
    });

    carpool.destinationAddress = 'New destination';
    carpool.schedule = [{ date: '2026-12-02', driver: 'Another family' }];
    assert.equal((await (await fetch(`${baseUrl}/routes`, { headers })).json()).destinationAddress, 'New destination');
    assert.deepEqual((await (await fetch(`${baseUrl}/schedule`, { headers })).json()).schedule, carpool.schedule);

    for (const endpoint of ['routes', 'schedule']) {
        assert.equal((await fetch(`${baseUrl}/${endpoint}`)).status, 401);
    }

    result = null;
    for (const endpoint of ['routes', 'schedule']) {
        assert.equal((await fetch(`${baseUrl}/${endpoint}`, { headers })).status, 500);
    }
});

test('session check gets the next driver from the current database schedule', async t => {
    const id = new ObjectId();
    const oldRide = { date: '2000-01-01', driver: { familyName: 'Past' } };
    const nextRide = { date: '2999-01-01', driver: { familyName: 'Current' } };
    let carpool = { schedule: [oldRide, nextRide] };
    const app = express();
    app.use((req, res, next) => {
        req.session = req.headers.authorization ? {
            carpoolName: 'Carpool',
            currentFamilyName: 'Family',
            carpoolId: id.toString(),
            description: 'Description'
        } : {};
        req.database = { collection: name => {
            assert.equal(name, 'carpoolList');
            return { findOne: async query => {
                assert.ok(query._id.equals(id));
                return carpool;
            } };
        } };
        next();
    });
    app.use('/', Authentication);
    app.use((err, req, res, next) => res.status(err.statusCode || 500).send(err.message));
    const server = http.createServer(app);
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    const url = `http://127.0.0.1:${server.address().port}/checkForSession`;
    const headers = { authorization: 'test' };

    assert.equal((await fetch(url)).status, 401);
    const response = await fetch(url, { headers });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
        carpoolName: 'Carpool',
        currentFamilyName: 'Family',
        nextDriver: nextRide,
        description: 'Description'
    });

    carpool.schedule = [oldRide];
    const noUpcomingRide = await fetch(url, { headers });
    assert.equal(noUpcomingRide.status, 200);
    assert.equal((await noUpcomingRide.json()).nextDriver, undefined);

    carpool = null;
    assert.equal((await fetch(url, { headers })).status, 500);
});
