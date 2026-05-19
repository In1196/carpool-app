import express from 'express';
import LoggedInOnlyMiddleware from '../LoggedInOnlyMiddleware.js';
import { ObjectId } from 'mongodb';

const router = express.Router();

router.use((req, res, next) => {
    req.carpoolList = req.database.collection('carpoolList');
    next();
});

router.use(LoggedInOnlyMiddleware);

router.route('/')
    .get(async (req, res, next) => {

        let id = req.session.carpoolId;
        const resultCarpool = await req.carpoolList.findOne({ _id: ObjectId.createFromHexString(id) });
        if (!resultCarpool) {
            throw new Error('loading of carpool document in /routes failed');
        }

        res.json({
            families: resultCarpool.families,
            currentFamilyName: req.session.currentFamilyName,
            carpoolDates: resultCarpool.carpoolDates,
            schedule: resultCarpool.schedule
        });
    })

export default router;