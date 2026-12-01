export function configureSocketAuthentication(io, sessionMiddleware) {
    io.engine.use(sessionMiddleware);

    io.use((socket, next) => {
        const { session, sessionID } = socket.request;
        const expiresAt = new Date(session?.cookie?.expires).getTime();

        if (!sessionID || !session?.currentFamilyName || !session.carpoolId ||
            !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
            return next(new Error('Authentication required'));
        }

        socket.join(`carpool:${session.carpoolId}`);
        socket.join(`session:${sessionID}`);

        const expiryTimer = setTimeout(() => socket.disconnect(true), expiresAt - Date.now());
        socket.on('disconnect', () => clearTimeout(expiryTimer));
        next();
    });
}
