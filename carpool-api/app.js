import express from 'express';
import 'dotenv/config';
import { MongoClient } from 'mongodb';
import Authentication from './routes/authentication.js'
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import Messages from './routes/messages.js';
import http from 'http';
import { Server } from 'socket.io';
import Routes from './routes/routes.js';
import Schedule from './routes/schedule.js';
import { configureSocketAuthentication } from './socketAuthentication.js';
import { getSessionConfig } from './sessionConfig.js';
import { errorHandler } from './errorHandler.js';

const { trustProxyHops, sessionOptions } = getSessionConfig(process.env);
const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const client = new MongoClient(uri);
await client.connect();
const sessionStore = MongoStore.create({ client, dbName: 'carpool' });
sessionStore.on('error', error => console.error('Session store error:', error));
const app = express();
if (trustProxyHops > 0) app.set('trust proxy', trustProxyHops);
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true
    }
});

const sessionMiddleware = session({ ...sessionOptions, store: sessionStore });
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(sessionMiddleware);
configureSocketAuthentication(io, sessionMiddleware);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(async (req, res, next) => {
    req.database = client.db('carpool');
    req.io = io;
    next();
})

app.use('/api', Authentication);
app.use('/api/messages', Messages);
app.use('/api/routes', Routes);
app.use('/api/schedule', Schedule);

app.use(function (req, res, next) {
    const error = new Error('404. Not found.');
    error.statusCode = 404;
    next(error);
});

app.use(errorHandler);

server.listen(process.env.PORT || 8080, () => {
    console.log(`Listening on port ${process.env.PORT || 8080}`);
});
