const { verifyToken } = require('../services/auth.service');

function configureGroupSocket(io, prisma) {
    io.use((socket, next) => {
        const token = socket.handshake.auth?.token;
        if (typeof token !== 'string') return next(new Error('Unauthorized'));
        try {
            const claims = verifyToken(token);
            socket.data.userId = claims.sub;
            return next();
        } catch {
            return next(new Error('Unauthorized'));
        }
    });

    io.on('connection', (socket) => {
        socket.on('group:join', async (groupId, acknowledge = () => {}) => {
            if (typeof groupId !== 'string') return acknowledge({ error: 'Mã nhóm không hợp lệ.' });
            try {
                const membership = await prisma.groupMember.findFirst({
                    where: { userId: socket.data.userId, group: { groupId } },
                    select: { groupId: true },
                });
                if (!membership) return acknowledge({ error: 'Bạn không phải là thành viên của nhóm này.' });
                socket.join(`group:${groupId}`);
                return acknowledge({ ok: true });
            } catch (error) {
                console.error('Socket membership check failed:', error);
                return acknowledge({ error: 'Không thể tham gia kênh nhóm. Vui lòng thử lại.' });
            }
        });
    });
}

module.exports = configureGroupSocket;
