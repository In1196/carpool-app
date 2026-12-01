import express from 'express';
import { ObjectId } from 'mongodb';
import LoggedInOnlyMiddleware from '../LoggedInOnlyMiddleware.js';
import { validText } from '../validation.js';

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
        const text = req.body?.body;
        if (!validText(text, 2000)) {
            return res.status(400).send('Please enter a message of up to 2,000 characters.');
        }
        const now = new Date();
        const message = {
            body: text.trim(),
            date: now,
            time: now.toLocaleTimeString(),
            onlyDate: now.toLocaleDateString(),
            author: req.session.currentFamilyName
        };

        try {
            let id = req.session.carpoolId;
            const result = await req.carpoolList.updateOne({ _id: ObjectId.createFromHexString(id) }, { $push: { messages: message } });
            if (!result.matchedCount) {
                throw new Error('Carpool not found');
            }
            req.io.to(`carpool:${id}`).emit('newMessage', message);
            res.status(201)
                .send(message);
        } catch (e) {
            next(e);
        }
    });

export default router;

