const cors = require('cors');
const express = require('express');
const config = require('./config/env');
const errorHandler = require('./middleware/errorHandler');
const createAuthRouter = require('./routes/auth.routes');
const createGroupsRouter = require('./routes/groups.routes');

function createApp(prisma, io) {
    const app = express();
    app.set('io', io);
    app.use(cors({
        origin: config.clientOrigins,
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization'],
    }));
    app.use(express.json({ limit: '1mb' }));
    app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
    app.use('/api/auth', createAuthRouter(prisma));
    app.use('/api/groups', createGroupsRouter(prisma));
    app.use(errorHandler);
    return app;
}

module.exports = createApp;
