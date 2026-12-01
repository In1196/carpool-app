const clientMessages = {
    400: 'Invalid request.',
    401: 'Please log in to continue.',
    403: 'Access denied.',
    404: 'Not found.',
    409: 'The request conflicts with existing data.',
    413: 'Request is too large.',
    429: 'Too many requests. Please try again later.'
};

export function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    const status = err.statusCode || err.status;
    if (Number.isInteger(status) && status >= 400 && status < 500) {
        return res.status(status).send(clientMessages[status] || 'Unable to process the request.');
    }

    const stack = typeof err.stack === 'string' ? err.stack.split('\n').slice(1).join('\n') : '';
    console.error('Unexpected API error:', err.name, req.method, stack);
    res.status(500).send('Something went wrong. Please try again later.');
}
