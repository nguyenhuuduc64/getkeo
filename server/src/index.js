const http = require('node:http');
const { Server } = require('socket.io');
const config = require('./config/env');
const createApp = require('./app');
const prisma = require('./db/prisma');
const configureGroupSocket = require('./sockets/group.socket');

const io = new Server({
    cors: { origin: config.clientOrigins, credentials: true },
});
const app = createApp(prisma, io);
const server = http.createServer(app);
io.attach(server);
configureGroupSocket(io, prisma);

server.listen(config.port, () => {
    console.log(`Lenkeo API listening on http://localhost:${config.port}`);
});

async function shutdown() {
    await new Promise((resolve) => io.close(resolve));
    await prisma.$disconnect();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
