import express from 'express';
import { ObjectId } from 'mongodb';
import LoggedInOnlyMiddleware from '../LoggedInOnlyMiddleware.js';

const router = express.Router();

router.use((req, res, next) => {
    req.carpoolList = req.database.collection('carpoolList');
    next();
});

router.route('/')
    .get(LoggedInOnlyMiddleware, async (req, res) => {
        const id = ObjectId.createFromHexString(req.session.carpoolId);
        const carpool = await req.carpoolList.findOne({ _id: id });
        if (!carpool) {
            throw new Error('loading of carpool document in /schedule failed');
        }

        res.json({
            families: carpool.families,
            currentFamilyName: req.session.currentFamilyName,
            carpoolDates: carpool.carpoolDates,
            schedule: carpool.schedule
        });
    })

export default router;