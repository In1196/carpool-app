import express from 'express';
import 'dotenv/config';
import { MongoClient } from 'mongodb';
import Authentication from './routes/authentication.js'
import cors from 'cors';
import session from 'express-session';
import Messages from './routes/messages.js';
import http from 'http';
import { Server } from 'socket.io';
import Routes from './routes/routes.js';
import Schedule from './routes/schedule.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true
    }
});

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: (24 * 60 * 60 * 1000) 
    }
}))

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
app.use(async (req, res, next) => {
    const client = new MongoClient(uri);
    req.database = client.db('carpool');
    req.io = io;
    next();
})

app.use('/', Authentication);
app.use('/messages', Messages);
app.use('/routes', Routes);
app.use('/schedule', Schedule);

app.use(function (req, res, next) {
    const error = new Error('404. Not found.');
    error.statusCode = 404;
    next(error);
});

app.use(function (err, req, res, next) {
    res.statusCode = err.statusCode || 500;
    res.end(err.message);
});

io.on('connection', () => {
});

server.listen(process.env.PORT || 8080, () => {
    console.log(`Listening on port ${process.env.PORT || 8080}`);
});
