const express = require('express');
const authenticate = require('../middleware/authenticate');
const { createToken, hashPassword, verifyPassword } = require('../services/auth.service');
const httpError = require('../utils/httpError');

function createAuthRouter(prisma) {
    const router = express.Router();

    router.post('/register', async (req, res) => {
        const body = req.body || {};
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
        const password = body.password;
        if (!name || name.length > 100) throw httpError(400, 'Vui lòng nhập họ tên (tối đa 100 ký tự).');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, 'Email không hợp lệ.');
        if (typeof password !== 'string' || password.length < 8) throw httpError(400, 'Mật khẩu cần có ít nhất 8 ký tự.');

        const user = await prisma.user.create({
            data: { name, email, passwordHash: await hashPassword(password) },
            select: { id: true, name: true, email: true },
        }).catch((error) => {
            if (error.code === 'P2002') throw httpError(409, 'Email này đã được đăng ký.');
            throw error;
        });
        res.status(201).json({ token: createToken(user.id), user });
    });

    router.post('/login', async (req, res) => {
        const body = req.body || {};
        const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
        const password = typeof body.password === 'string' ? body.password : '';
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !(await verifyPassword(password, user.passwordHash))) {
            throw httpError(401, 'Email hoặc mật khẩu không chính xác.');
        }
        res.json({
            token: createToken(user.id),
            user: { id: user.id, name: user.name, email: user.email },
        });
    });

    router.get('/me', authenticate, async (req, res) => {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: { id: true, name: true, email: true },
        });
        if (!user) throw httpError(401, 'Tài khoản không còn tồn tại.');
        res.json({ user });
    });

    router.delete('/me', authenticate, async (req, res) => {
        await prisma.$transaction(async (transaction) => {
            const memberships = await transaction.groupMember.findMany({
                where: { userId: req.userId },
                include: { group: { include: { members: true } } },
            });
            for (const membership of memberships) {
                if (membership.group.ownerId !== req.userId) continue;
                const otherMembers = membership.group.members.filter((member) => member.userId !== req.userId);
                if (!otherMembers.length) {
                    await transaction.group.delete({ where: { id: membership.group.id } });
                } else {
                    const nextOwner = otherMembers[Math.floor(Math.random() * otherMembers.length)];
                    await transaction.group.update({
                        where: { id: membership.group.id },
                        data: { ownerId: nextOwner.userId },
                    });
                }
            }
            await transaction.user.delete({ where: { id: req.userId } });
        });
        res.sendStatus(204);
    });

    return router;
}

module.exports = createAuthRouter;
