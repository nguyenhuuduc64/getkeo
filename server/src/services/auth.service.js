const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const httpError = require('../utils/httpError');

const TOKEN_EXPIRY = '7d';

function createToken(userId) {
    return jwt.sign({ sub: userId }, jwtSecret, { expiresIn: TOKEN_EXPIRY });
}

function verifyToken(token) {
    return jwt.verify(token, jwtSecret);
}

function hashPassword(password) {
    return bcrypt.hash(password, 12);
}

function verifyPassword(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
}

function createAuthService(prisma) {
    return {
        async register(body = {}) {
            if (!body || typeof body !== 'object') body = {};
            const name = typeof body.name === 'string' ? body.name.trim() : '';
            const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
            const password = body.password;

            if (!name || name.length > 100) {
                throw httpError(400, 'Vui lòng nhập họ tên (tối đa 100 ký tự).');
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                throw httpError(400, 'Email không hợp lệ.');
            }
            if (typeof password !== 'string' || password.length < 8) {
                throw httpError(400, 'Mật khẩu cần có ít nhất 8 ký tự.');
            }

            let user;
            try {
                user = await prisma.user.create({
                    data: { name, email, passwordHash: await hashPassword(password) },
                    select: { id: true, name: true, email: true },
                });
            } catch (error) {
                if (error.code === 'P2002') throw httpError(409, 'Email này đã được đăng ký.');
                throw error;
            }

            return { token: createToken(user.id), user };
        },

        async login(body = {}) {
            if (!body || typeof body !== 'object') body = {};
            const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
            const password = typeof body.password === 'string' ? body.password : '';
            const user = await prisma.user.findUnique({ where: { email } });
            if (!user || !(await verifyPassword(password, user.passwordHash))) {
                throw httpError(401, 'Email hoặc mật khẩu không chính xác.');
            }
            return {
                token: createToken(user.id),
                user: { id: user.id, name: user.name, email: user.email },
            };
        },

        async getCurrentUser(userId) {
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, name: true, email: true },
            });
            if (!user) throw httpError(401, 'Tài khoản không còn tồn tại.');
            return user;
        },

        async deleteAccount(userId) {
            await prisma.$transaction(async (transaction) => {
                const memberships = await transaction.groupMember.findMany({
                    where: { userId },
                    include: { group: { include: { members: true } } },
                });
                for (const membership of memberships) {
                    if (membership.group.ownerId !== userId) continue;
                    const otherMembers = membership.group.members.filter((member) => member.userId !== userId);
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
                await transaction.user.delete({ where: { id: userId } });
            });
        },
    };
}

module.exports = {
    createAuthService,
    createToken,
    hashPassword,
    verifyPassword,
    verifyToken,
};
