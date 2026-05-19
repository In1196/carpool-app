import express from 'express';
import bcrypt from 'bcrypt';
import { isFuture, isToday } from "date-fns";
import { ObjectId } from 'mongodb';

const router = express.Router();

router.use((req, res, next) => {
    req.carpoolList = req.database.collection('carpoolList');
    next();
})

router.post('/login', async (req, res, next) => {
    try {
        const resultCarpool = await req.carpoolList.findOne({ carpoolName: req.body.carpoolName });
        if (!resultCarpool) {
            const error = new Error('Invalid Credentials');
            error.statusCode = 401;
            throw error;
        }
        const families = resultCarpool.families;

        if (!families.some(f => f.familyName === req.body.currentFamilyName)) {
            const error = new Error('Invalid Credentials');
            error.statusCode = 401;
            throw error;
        }

        if (!await bcrypt.compare(req.body.password, resultCarpool.password)) {
            const error = new Error('Invalid Credentials');
            error.statusCode = 401;
            throw error;
        }

        req.session.carpoolName = req.body.carpoolName;
        req.session.currentFamilyName = req.body.currentFamilyName;
        req.session.description = resultCarpool.description;
        req.session.carpoolId = resultCarpool._id.toString();

        // req.session.families = families; 
        // req.session.destinationAddress = resultCarpool.destinationAddress;
        // req.session.carpoolDates = resultCarpool.carpoolDates;
        // req.session.schedule = resultCarpool.schedule;
        req.session.nextDriver = resultCarpool.schedule?.find(d => isToday(d.date) || isFuture(d.date));//returns an object of date, and familyName and familyAddress object

        res.status(204).end();
    } catch (e) {
        e.statusCode = e.statusCode || 500;
        next(e);
    }
});

router.get('/checkForSession', async (req, res, next) => {

    if (!req.session.carpoolName) {
        return res.status(401).json({ message: 'No active session' });
    }

    let id = req.session.carpoolId;
    const resultCarpool = await req.carpoolList.findOne({ _id: ObjectId.createFromHexString(id) });
    if (!resultCarpool) {
        throw new Error('loading of carpool document in /routes failed');
    }

    const nextD = resultCarpool.schedule?.find(d => isToday(d.date) || isFuture(d.date));

    const session = {
        carpoolName: req.session.carpoolName,
        currentFamilyName: req.session.currentFamilyName,
        nextDriver: nextD,
        description: req.session.description
    }
    res.send(session);
});

router.post('/register', async (req, res, next) => {
    const { carpoolName, password, description, families, destinationAddress, messages, carpoolDates } = req.body;

    const schedule = carpoolDates.map((d, i) => {
        let x = (families.length + i) % families.length;
        return {
            date: d,
            driver: families[x]
        };
    });

    try {
        if (!carpoolName || !password || !families) {
            const error = new Error('Carpool Name, password, and families are required');
            error.statusCode = 422;
            return next(error);
        }
        const hash = await bcrypt.hash(password, 10);
        const results = await req.carpoolList.insertOne({
            carpoolName: carpoolName,
            password: hash,
            description: description,
            families: families,
            destinationAddress: destinationAddress,
            messages: messages,
            carpoolDates: carpoolDates,
            schedule: schedule
        });

        if (!results) {
            const error = new Error('failed mongo sitch');
            error.statusCode = 409;
        }
        res.statusCode = 201;
        res.end();

    } catch (e) {
        if (e.code === 11000) {
            return next(new Error(`${carpoolName} is already taken. Please try a different one.`));
        }
        next(e);
    }
});

router.post('/logout', (req, res, next) => {
    req.session.destroy();
    res.status(204).end();
});

export default router;