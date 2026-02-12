import express from 'express';
import LoggedInOnlyMiddleware from '../LoggedInOnlyMiddleware.js';

const router = express.Router();

router.use((req, res, next) => {
    req.carpoolList = req.database.collection('carpoolList');
    next();
});

router.route('/')
    .get(LoggedInOnlyMiddleware, (req, res, next) => {

        if (!req.session) {
            return res.status(401).json({ error: 'No session found' });
        }

        res.json({
            destinationAddress: req.session.destinationAddress,
            families: req.session.families,
            currentFamilyName: req.session.currentFamilyName
        });
    })

export default router;