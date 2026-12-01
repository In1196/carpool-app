export function getSessionConfig(env) {
    const production = env.NODE_ENV === 'production';
    const proxyHops = env.TRUST_PROXY_HOPS || '0';

    if (!env.SESSION_SECRET || (production && env.SESSION_SECRET.length < 32)) {
        throw new Error('SESSION_SECRET is required and must be at least 32 characters in production');
    }
    if (production && (!env.MONGODB_URI || !env.CLIENT_URL)) {
        throw new Error('MONGODB_URI and CLIENT_URL are required in production');
    }
    if (production) {
        let clientUrl;
        try {
            clientUrl = new URL(env.CLIENT_URL);
        } catch {
            throw new Error('CLIENT_URL must be an HTTPS origin in production');
        }
        if (clientUrl.protocol !== 'https:' || clientUrl.origin !== env.CLIENT_URL) {
            throw new Error('CLIENT_URL must be an HTTPS origin in production');
        }
    }
    if (!/^\d+$/.test(proxyHops) || !Number.isSafeInteger(Number(proxyHops))) {
        throw new Error('TRUST_PROXY_HOPS must be a non-negative integer');
    }

    return {
        trustProxyHops: Number(proxyHops),
        sessionOptions: {
            secret: env.SESSION_SECRET,
            resave: false,
            saveUninitialized: false,
            cookie: {
                maxAge: 24 * 60 * 60 * 1000,
                httpOnly: true,
                secure: production,
                sameSite: 'lax'
            }
        }
    };
}
