import express from 'express';
import bcrypt from 'bcrypt';
import { isFuture, isToday, isValid, parseISO } from "date-fns";
import { ObjectId } from 'mongodb';
import { validPassword, validText } from '../validation.js';

const router = express.Router();

router.use((req, res, next) => {
    req.carpoolList = req.database.collection('carpoolList');
    next();
})

router.post('/login', async (req, res, next) => {
    const { carpoolName, currentFamilyName, password } = req.body ?? {};
    if (!validText(carpoolName, 100) || !validText(currentFamilyName, 100) || !validPassword(password)) {
        return res.status(400).send('Please provide valid login information.');
    }

    try {
        const resultCarpool = await req.carpoolList.findOne({ carpoolName });
        if (!resultCarpool) {
            return res.status(401).send('Invalid credentials.');
        }
        const families = resultCarpool.families;

        if (!families.some(f => f.familyName === currentFamilyName)) {
            return res.status(401).send('Invalid credentials.');
        }

        if (!await bcrypt.compare(password, resultCarpool.password)) {
            return res.status(401).send('Invalid credentials.');
        }

        req.io.in(`session:${req.sessionID}`).disconnectSockets(true);
        req.session.carpoolName = carpoolName;
        req.session.currentFamilyName = currentFamilyName;
        req.session.description = resultCarpool.description;
        req.session.carpoolId = resultCarpool._id.toString();
        req.session.families = families; 
        req.session.destinationAddress = resultCarpool.destinationAddress;
        req.session.carpoolDates = resultCarpool.carpoolDates;
        req.session.schedule = resultCarpool.schedule;
        req.session.nextDriver = resultCarpool.schedule.find(d => isToday(d.date) || isFuture(d.date));//returns an object of date, and familyName and familyAddress object

        res.status(204).end();
    } catch (e) {
        next(e);
    }
});

router.get('/checkForSession', async (req, res, next) => {

    if (!req.session.carpoolName) {
        return res.status(401).json({ message: 'No active session' });
    }

    const id = ObjectId.createFromHexString(req.session.carpoolId);
    const carpool = await req.carpoolList.findOne({ _id: id });
    if (!carpool) {
        throw new Error('loading of carpool document in /checkForSession failed');
    }
    const nextD = carpool.schedule?.find(d => isToday(d.date) || isFuture(d.date));

    const session = {
        carpoolName: req.session.carpoolName,
        currentFamilyName: req.session.currentFamilyName,
        nextDriver: nextD,
        description: req.session.description
    }
    res.send(session);
});

router.post('/register', async (req, res, next) => {
    const { carpoolName, password, description = '', families, destinationAddress, carpoolDates } = req.body ?? {};

    if (!validText(carpoolName, 100)) {
        return res.status(400).send('Please provide a carpool name of up to 100 characters.');
    }
    if (!validPassword(password)) {
        return res.status(400).send('Please provide a non-empty password of up to 72 UTF-8 bytes.');
    }
    if (typeof description !== 'string' || description.length > 500) {
        return res.status(400).send('Please provide a description of up to 500 characters.');
    }
    if (!Array.isArray(families) || families.length < 1 || families.length > 20 ||
        families.some(family => !family || !validText(family.familyName, 100) || !validText(family.familyAddress, 250))) {
        return res.status(400).send('Please provide 1 to 20 families with valid names and addresses.');
    }
    if (!validText(destinationAddress, 250)) {
        return res.status(400).send('Please provide a destination address of up to 250 characters.');
    }
    if (!Array.isArray(carpoolDates) || carpoolDates.length < 1 || carpoolDates.length > 500 ||
        carpoolDates.some(date => typeof date !== 'string' || !isValid(parseISO(date)))) {
        return res.status(400).send('Please provide 1 to 500 valid carpool dates.');
    }

    const safeFamilies = families.map(({ familyName, familyAddress }) => ({ familyName, familyAddress }));
    const schedule = carpoolDates.map((date, index) => ({
        date,
        driver: safeFamilies[index % safeFamilies.length]
    }));

    try {
        const hash = await bcrypt.hash(password, 10);
        const results = await req.carpoolList.insertOne({
            carpoolName: carpoolName,
            password: hash,
            description: description,
            families: safeFamilies,
            destinationAddress: destinationAddress,
            messages: [],
            carpoolDates: carpoolDates,
            schedule: schedule
        });

        if (!results.acknowledged) {
            throw new Error('Registration was not acknowledged by the database');
        }
        res.statusCode = 201;
        res.end();

    } catch (e) {
        if (e.code === 11000) {
            return res.status(409).send('Carpool name is already taken. Please try a different one.');
        }
        next(e);
    }
});

router.post('/logout', (req, res, next) => {
    req.io.in(`session:${req.sessionID}`).disconnectSockets(true);
    req.session.destroy(err => {
        if (err) return next(err);
        res.status(204).end();
    });
});

export default router;