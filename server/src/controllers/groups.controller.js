function createGroupsController(groupsService) {
    return {
        listGroups: async (req, res) => {
            const groups = await groupsService.listGroups(req.userId);
            res.json({ groups });
        },

        createGroup: async (req, res) => {
            const group = await groupsService.createGroup(req.userId, req.body);
            res.status(201).json({ group });
        },

        joinGroup: async (req, res) => {
            const group = await groupsService.joinGroup(req.params.groupId, req.userId);
            res.json({ group });
        },

        getGroup: async (req, res) => {
            const group = await groupsService.getGroup(req.params.groupId, req.userId);
            res.json({ group });
        },

        requireBackgroundMembership: async (req, _res, next) => {
            req.backgroundGroup = await groupsService.requireMembership(req.params.groupId, req.userId);
            next();
        },

        updateBackground: async (req, res) => {
            const group = await groupsService.updateBackground(req.backgroundGroup, req.file);
            req.app.get('io').to(`group:${group.groupId}`).emit(
                'background:updated',
                { groupId: group.groupId, backgroundImage: group.backgroundImage },
            );
            res.json({ group });
        },

        removeBackground: async (req, res) => {
            const result = await groupsService.removeBackground(req.params.groupId, req.userId);
            if (result.changed) {
                req.app.get('io').to(`group:${result.group.groupId}`).emit(
                    'background:updated',
                    { groupId: result.group.groupId, backgroundImage: null },
                );
            }
            res.json({ group: result.group });
        },

        getMembers: async (req, res) => {
            const members = await groupsService.getMembers(req.params.groupId, req.userId);
            res.json({ members });
        },

        updateAvailability: async (req, res) => {
            const result = await groupsService.updateAvailability(req.params.groupId, req.userId, req.body);
            req.app.get('io').to(`group:${result.groupId}`).emit('availability:updated', result.availability);
            res.json({ availability: result.availability });
        },

        getOverlappingSlots: async (req, res) => {
            const result = await groupsService.getOverlappingSlots(req.params.groupId, req.userId);
            res.json(result);
        },

        getMessages: async (req, res) => {
            const messages = await groupsService.getMessages(req.params.groupId, req.userId, req.query.limit);
            res.json({ messages });
        },

        createMessage: async (req, res) => {
            const message = await groupsService.createMessage(req.params.groupId, req.userId, req.body);
            req.app.get('io').to(`group:${message.groupId}`).emit('message:new', message);
            res.status(201).json({ message });
        },

        deleteGroup: async (req, res) => {
            await groupsService.deleteGroup(req.params.groupId, req.userId);
            res.sendStatus(204);
        },

        leaveGroup: async (req, res) => {
            await groupsService.leaveGroup(req.params.groupId, req.userId);
            res.sendStatus(204);
        },
    };
}

module.exports = createGroupsController;
