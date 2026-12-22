const crypto = require('node:crypto');
const { calculateCommonSlots } = require('../overlap');
const { removeGroupBackground, storeGroupBackground } = require('../utils/groupBackground');
const httpError = require('../utils/httpError');

function publicGroup(group) {
    return {
        groupId: group.groupId,
        name: group.name,
        ownerId: group.ownerId,
        createdAt: group.createdAt.toISOString(),
        backgroundImage: group.backgroundImage,
    };
}

function createGroupsService(prisma) {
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

    async function cleanupBackground(backgroundImage) {
        try {
            await removeGroupBackground(backgroundImage);
        } catch (error) {
            console.error('Không thể dọn ảnh nền nhóm:', error);
        }
    }

    return {
        async listGroups(userId) {
            const memberships = await prisma.groupMember.findMany({
                where: { userId },
                include: { group: true },
                orderBy: { joinedAt: 'desc' },
            });
            return memberships.map(({ group }) => publicGroup(group));
        },

        async createGroup(userId, input = {}) {
            if (!input || typeof input !== 'object') input = {};
            const name = typeof input.name === 'string' ? input.name.trim() : '';
            if (!name || name.length > 100) {
                throw httpError(400, 'Tên nhóm không được để trống (tối đa 100 ký tự).');
            }
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (!user) throw httpError(401, 'Tài khoản không còn tồn tại.');

            for (let attempt = 0; attempt < 10; attempt++) {
                const groupId = String(crypto.randomInt(100000, 1000000));
                try {
                    const group = await prisma.$transaction(async (transaction) => transaction.group.create({
                        data: {
                            groupId,
                            name,
                            ownerId: userId,
                            members: { create: { userId } },
                            availabilities: {
                                create: { userId, userName: user.name, timeSlots: [] },
                            },
                        },
                    }));
                    return publicGroup(group);
                } catch (error) {
                    if (error.code !== 'P2002') throw error;
                }
            }
            throw httpError(503, 'Không thể tạo mã nhóm. Vui lòng thử lại.');
        },

        async joinGroup(groupId, userId) {
            const group = await findGroup(groupId);
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (!user) throw httpError(401, 'Tài khoản không còn tồn tại.');
            await prisma.$transaction(async (transaction) => {
                await transaction.groupMember.upsert({
                    where: { groupId_userId: { groupId: group.id, userId } },
                    create: { groupId: group.id, userId },
                    update: {},
                });
                await transaction.availability.upsert({
                    where: { groupId_userId: { groupId: group.groupId, userId } },
                    create: {
                        groupId: group.groupId,
                        userId,
                        userName: user.name,
                        timeSlots: [],
                    },
                    update: {},
                });
            });
            return publicGroup(group);
        },

        async getGroup(groupId, userId) {
            return publicGroup(await requireMembership(groupId, userId));
        },

        requireMembership,

        async updateBackground(group, file) {
            if (!file) throw httpError(400, 'Vui lòng chọn ảnh nền cho nhóm.');
            const backgroundImage = await storeGroupBackground(file);
            let updatedGroup;
            try {
                updatedGroup = await prisma.group.update({
                    where: { id: group.id },
                    data: { backgroundImage },
                });
            } catch (error) {
                await cleanupBackground(backgroundImage);
                throw error;
            }

            if (group.backgroundImage) await cleanupBackground(group.backgroundImage);
            return publicGroup(updatedGroup);
        },

        async removeBackground(groupId, userId) {
            const group = await requireMembership(groupId, userId);
            if (!group.backgroundImage) return { group: publicGroup(group), changed: false };

            const updatedGroup = await prisma.group.update({
                where: { id: group.id },
                data: { backgroundImage: null },
            });
            await cleanupBackground(group.backgroundImage);
            return { group: publicGroup(updatedGroup), changed: true };
        },

        async getMembers(groupId, userId) {
            const group = await requireMembership(groupId, userId);
            const availabilities = await prisma.availability.findMany({
                where: { groupId: group.groupId },
                orderBy: { updatedAt: 'asc' },
            });
            return availabilities.map(({ groupId: memberGroupId, userId: memberUserId, userName, timeSlots }) => ({
                groupId: memberGroupId,
                userId: memberUserId,
                userName,
                timeSlots,
            }));
        },

        async updateAvailability(groupId, userId, input = {}) {
            if (!input || typeof input !== 'object') input = {};
            const group = await requireMembership(groupId, userId);
            const slots = input.timeSlots;
            if (!Array.isArray(slots) || slots.length > 500) {
                throw httpError(400, 'Danh sách khung giờ không hợp lệ.');
            }
            for (const slot of slots) {
                if (typeof slot?.startTime !== 'string' || typeof slot?.endTime !== 'string'
                    || !Number.isFinite(Date.parse(slot.startTime)) || !Number.isFinite(Date.parse(slot.endTime))
                    || Date.parse(slot.startTime) >= Date.parse(slot.endTime)) {
                    throw httpError(400, 'Mỗi khung giờ cần có thời điểm bắt đầu và kết thúc hợp lệ.');
                }
            }
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (!user) throw httpError(401, 'Tài khoản không còn tồn tại.');
            const availability = await prisma.availability.upsert({
                where: { groupId_userId: { groupId: group.groupId, userId } },
                create: {
                    groupId: group.groupId,
                    userId,
                    userName: user.name,
                    timeSlots: slots,
                },
                update: { userName: user.name, timeSlots: slots },
            });
            return {
                groupId: group.groupId,
                availability: {
                    groupId: availability.groupId,
                    userId: availability.userId,
                    userName: availability.userName,
                    timeSlots: availability.timeSlots,
                },
            };
        },

        async getOverlappingSlots(groupId, userId) {
            const group = await requireMembership(groupId, userId);
            const availabilities = await prisma.availability.findMany({ where: { groupId: group.groupId } });
            return {
                groupId: group.groupId,
                overlappingSlots: calculateCommonSlots(availabilities.map(({ timeSlots }) => timeSlots)),
            };
        },

        async getMessages(groupId, userId, rawLimit) {
            const group = await requireMembership(groupId, userId);
            const parsedLimit = Number.parseInt(rawLimit, 10);
            const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 100) : 50;
            const found = await prisma.message.findMany({
                where: { groupId: group.id },
                orderBy: { createdAt: 'desc' },
                take: limit,
            });
            return found.reverse().map((message) => ({
                messageId: message.messageId,
                groupId: group.groupId,
                senderId: message.senderId,
                senderName: message.senderName,
                content: message.content,
                createdAt: message.createdAt.toISOString(),
            }));
        },

        async createMessage(groupId, userId, input = {}) {
            if (!input || typeof input !== 'object') input = {};
            const group = await requireMembership(groupId, userId);
            const content = typeof input.content === 'string' ? input.content.trim() : '';
            if (!content || content.length > 2000) {
                throw httpError(400, 'Tin nhắn không được để trống và tối đa 2.000 ký tự.');
            }
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { name: true },
            });
            if (!user) throw httpError(401, 'Tài khoản không còn tồn tại.');
            const message = await prisma.message.create({
                data: {
                    groupId: group.id,
                    senderId: userId,
                    senderName: user.name,
                    content,
                },
            });
            return {
                messageId: message.messageId,
                groupId: group.groupId,
                senderId: userId,
                senderName: user.name,
                content: message.content,
                createdAt: message.createdAt.toISOString(),
            };
        },

        async deleteGroup(groupId, userId) {
            const group = await findGroup(groupId);
            if (group.ownerId !== userId) throw httpError(403, 'Chỉ chủ nhóm mới có thể xóa nhóm.');
            await prisma.group.delete({ where: { id: group.id } });
            await cleanupBackground(group.backgroundImage);
        },

        async leaveGroup(groupId, userId) {
            const group = await requireMembership(groupId, userId);
            let deletedBackground = null;
            await prisma.$transaction(async (transaction) => {
                if (group.ownerId === userId) {
                    const others = await transaction.groupMember.findMany({
                        where: { groupId: group.id, userId: { not: userId } },
                    });
                    if (!others.length) {
                        await transaction.group.delete({ where: { id: group.id } });
                        deletedBackground = group.backgroundImage;
                        return;
                    }
                    const owner = others[crypto.randomInt(others.length)];
                    await transaction.group.update({
                        where: { id: group.id },
                        data: { ownerId: owner.userId },
                    });
                }
                await transaction.groupMember.delete({
                    where: { groupId_userId: { groupId: group.id, userId } },
                });
                await transaction.availability.deleteMany({
                    where: { groupId: group.groupId, userId },
                });
            });
            if (deletedBackground) await cleanupBackground(deletedBackground);
        },
    };
}

module.exports = createGroupsService;
