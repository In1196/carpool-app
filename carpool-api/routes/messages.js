import express from 'express';
import { ObjectId } from 'mongodb';
import LoggedInOnlyMiddleware from '../LoggedInOnlyMiddleware.js';

const router = express.Router();

router.use((req, res, next) => {
    req.carpoolList = req.database.collection('carpoolList');
    next();
});

router.route('/')
    .get(LoggedInOnlyMiddleware, async (req, res, next) => {
        try {
            let id = req.session.carpoolId;
            const resultCarpool = await req.carpoolList.findOne({ _id: ObjectId.createFromHexString(id) });
            if (!resultCarpool) {
                throw new Error('loading of carpool document in /posts failed');
            }
            const messages = resultCarpool.messages;
            res.send(messages);
        } catch (e) {
            next(e);
        }
    }).post(LoggedInOnlyMiddleware, async (req, res, next) => {
        req.body.date = new Date();
        req.body.time = new Date().toLocaleTimeString();
        req.body.onlyDate = new Date().toLocaleDateString();
        req.body.author = req.session.currentFamilyName;

        try {
            let id = req.session.carpoolId;
            const result = await req.carpoolList.updateOne({ _id: ObjectId.createFromHexString(id) }, { $push: { messages: req.body } });
            req.io.emit('newMessage', req.body);
            res.status(201)
                .send(req.body);
        } catch (e) {
            next(e);
        }
    });

export default router;

