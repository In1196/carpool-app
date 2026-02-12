import express from 'express';
import LoggedInOnlyMiddleware from '../LoggedInOnlyMiddleware.js';

const router = express.Router();

router.route('/')
    .get(LoggedInOnlyMiddleware, (req, res, next) => {

        if (!req.session) {
            return res.status(401).json({ error: 'No session found' });
        }

        res.json({
            families: req.session.families,
            currentFamilyName: req.session.currentFamilyName,
            carpoolDates: req.session.carpoolDates,
            schedule: req.session.schedule
        });
    })

export default router;