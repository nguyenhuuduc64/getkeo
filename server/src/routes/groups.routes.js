const crypto = require('node:crypto');
const express = require('express');
const authenticate = require('../middleware/authenticate');
const { calculateCommonSlots } = require('../overlap');
const httpError = require('../utils/httpError');

function publicGroup(group) {
    return {
        groupId: group.groupId,
        name: group.name,
        ownerId: group.ownerId,
        createdAt: group.createdAt.toISOString(),
    };
}

function createGroupsRouter(prisma) {
    const router = express.Router();

    async function findGroup(groupId) {
        const group = await prisma.group.findUnique({ where: { groupId } });
        if (!group) throw httpError(404, `Không tìm thấy nhóm có mã "${groupId}".`);
        return group;
    }

    async function requireMembership(groupId, userId) {
        const membership = await prisma.groupMember.findFirst({
            where: { userId, group: { groupId } },
            include: { group: true },
        });
        if (!membership) throw httpError(403, 'Bạn không phải là thành viên của nhóm này.');
        return membership.group;
    }

    router.use(authenticate);

    router.get('/', async (req, res) => {
        const memberships = await prisma.groupMember.findMany({
            where: { userId: req.userId },
            include: { group: true },
            orderBy: { joinedAt: 'desc' },
        });
        res.json({ groups: memberships.map(({ group }) => publicGroup(group)) });
    });

    router.post('/', async (req, res) => {
        const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
        if (!name || name.length > 100) throw httpError(400, 'Tên nhóm không được để trống (tối đa 100 ký tự).');
        const user = await prisma.user.findUnique({ where: { id: req.userId } });
        if (!user) throw httpError(401, 'Tài khoản không còn tồn tại.');

        let group;
        for (let attempt = 0; attempt < 10; attempt++) {
            const groupId = String(crypto.randomInt(100000, 1000000));
            try {
                group = await prisma.$transaction(async (transaction) => {
                    const created = await transaction.group.create({
                        data: {
                            groupId,
                            name,
                            ownerId: req.userId,
                            members: { create: { userId: req.userId } },
                            availabilities: {
                                create: {
                                    userId: req.userId,
                                    userName: user.name,
                                    timeSlots: [],
                                },
                            },
                        },
                    });
                    return publicGroup(created);
                });
                break;
            } catch (error) {
                if (error.code !== 'P2002') throw error;
            }
        }
        if (!group) throw httpError(503, 'Không thể tạo mã nhóm. Vui lòng thử lại.');
        res.status(201).json({ group });
    });

    router.post('/:groupId/join', async (req, res) => {
        const group = await findGroup(req.params.groupId);
        const user = await prisma.user.findUnique({ where: { id: req.userId } });
        if (!user) throw httpError(401, 'Tài khoản không còn tồn tại.');
        await prisma.$transaction(async (transaction) => {
            await transaction.groupMember.upsert({
                where: { groupId_userId: { groupId: group.id, userId: req.userId } },
                create: { groupId: group.id, userId: req.userId },
                update: {},
            });
            await transaction.availability.upsert({
                where: { groupId_userId: { groupId: group.groupId, userId: req.userId } },
                create: {
                    groupId: group.groupId,
                    userId: req.userId,
                    userName: user.name,
                    timeSlots: [],
                },
                update: {},
            });
        });
        res.json({ group: publicGroup(group) });
    });

    router.get('/:groupId', async (req, res) => {
        const group = await requireMembership(req.params.groupId, req.userId);
        res.json({ group: publicGroup(group) });
    });

    router.get('/:groupId/members', async (req, res) => {
        const group = await requireMembership(req.params.groupId, req.userId);
        const availabilities = await prisma.availability.findMany({
            where: { groupId: group.groupId },
            orderBy: { updatedAt: 'asc' },
        });
        res.json({
            members: availabilities.map(({ groupId, userId, userName, timeSlots }) => ({
                groupId, userId, userName, timeSlots,
            })),
        });
    });

    router.put('/:groupId/availability', async (req, res) => {
        const group = await requireMembership(req.params.groupId, req.userId);
        const slots = req.body?.timeSlots;
        if (!Array.isArray(slots) || slots.length > 500) throw httpError(400, 'Danh sách khung giờ không hợp lệ.');
        for (const slot of slots) {
            if (typeof slot?.startTime !== 'string' || typeof slot?.endTime !== 'string'
                || !Number.isFinite(Date.parse(slot.startTime)) || !Number.isFinite(Date.parse(slot.endTime))
                || Date.parse(slot.startTime) >= Date.parse(slot.endTime)) {
                throw httpError(400, 'Mỗi khung giờ cần có thời điểm bắt đầu và kết thúc hợp lệ.');
            }
        }
        const user = await prisma.user.findUnique({ where: { id: req.userId } });
        if (!user) throw httpError(401, 'Tài khoản không còn tồn tại.');
        const availability = await prisma.availability.upsert({
            where: { groupId_userId: { groupId: group.groupId, userId: req.userId } },
            create: {
                groupId: group.groupId,
                userId: req.userId,
                userName: user.name,
                timeSlots: slots,
            },
            update: { userName: user.name, timeSlots: slots },
        });
        const updated = {
            groupId: availability.groupId,
            userId: availability.userId,
            userName: availability.userName,
            timeSlots: availability.timeSlots,
        };
        req.app.get('io').to(`group:${group.groupId}`).emit('availability:updated', updated);
        res.json({ availability: updated });
    });

    router.get('/:groupId/overlap', async (req, res) => {
        const group = await requireMembership(req.params.groupId, req.userId);
        const availabilities = await prisma.availability.findMany({ where: { groupId: group.groupId } });
        res.json({
            groupId: group.groupId,
            overlappingSlots: calculateCommonSlots(availabilities.map(({ timeSlots }) => timeSlots)),
        });
    });

    router.get('/:groupId/messages', async (req, res) => {
        const group = await requireMembership(req.params.groupId, req.userId);
        const rawLimit = Number.parseInt(req.query.limit, 10);
        const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 50;
        const found = await prisma.message.findMany({
            where: { groupId: group.id },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
        res.json({
            messages: found.reverse().map((message) => ({
                messageId: message.messageId,
                groupId: group.groupId,
                senderId: message.senderId,
                senderName: message.senderName,
                content: message.content,
                createdAt: message.createdAt.toISOString(),
            })),
        });
    });

    router.post('/:groupId/messages', async (req, res) => {
        const group = await requireMembership(req.params.groupId, req.userId);
        const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
        if (!content || content.length > 2000) throw httpError(400, 'Tin nhắn không được để trống và tối đa 2.000 ký tự.');
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: { name: true },
        });
        if (!user) throw httpError(401, 'Tài khoản không còn tồn tại.');
        const message = await prisma.message.create({
            data: {
                groupId: group.id,
                senderId: req.userId,
                senderName: user.name,
                content,
            },
        });
        const responseMessage = {
            messageId: message.messageId,
            groupId: group.groupId,
            senderId: req.userId,
            senderName: user.name,
            content: message.content,
            createdAt: message.createdAt.toISOString(),
        };
        req.app.get('io').to(`group:${group.groupId}`).emit('message:new', responseMessage);
        res.status(201).json({ message: responseMessage });
    });

    router.delete('/:groupId', async (req, res) => {
        const group = await findGroup(req.params.groupId);
        if (group.ownerId !== req.userId) throw httpError(403, 'Chỉ chủ nhóm mới có thể xóa nhóm.');
        await prisma.group.delete({ where: { id: group.id } });
        res.sendStatus(204);
    });

    router.delete('/:groupId/membership', async (req, res) => {
        const group = await requireMembership(req.params.groupId, req.userId);
        await prisma.$transaction(async (transaction) => {
            if (group.ownerId === req.userId) {
                const others = await transaction.groupMember.findMany({
                    where: { groupId: group.id, userId: { not: req.userId } },
                });
                if (!others.length) {
                    await transaction.group.delete({ where: { id: group.id } });
                    return;
                }
                const owner = others[crypto.randomInt(others.length)];
                await transaction.group.update({ where: { id: group.id }, data: { ownerId: owner.userId } });
            }
            await transaction.groupMember.delete({
                where: { groupId_userId: { groupId: group.id, userId: req.userId } },
            });
            await transaction.availability.deleteMany({
                where: { groupId: group.groupId, userId: req.userId },
            });
        });
        res.sendStatus(204);
    });

    return router;
}

module.exports = createGroupsRouter;
