const configuredUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8080/api' : '');

if (!configuredUrl) {
    throw new Error('VITE_API_URL must be set for production builds');
}

export const apiUrl = configuredUrl.replace(/\/+$/, '');
