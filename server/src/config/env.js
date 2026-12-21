const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32 || jwtSecret === 'replace-with-a-long-random-secret') {
    throw new Error(
        'JWT_SECRET is missing or invalid. Copy server\\.env.example to server\\.env, '
        + 'then set JWT_SECRET to a random value of at least 32 characters. '
        + 'Generate one with: node -e "console.log(require(\'node:crypto\').randomBytes(32).toString(\'hex\'))"',
    );
}

if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is missing. Configure it in server\\.env before starting the API.');
}

const config = {
    jwtSecret,
    port: Number(process.env.PORT) || 4000,
    clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
};

module.exports = config;
