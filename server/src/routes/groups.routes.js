const express = require('express');
const authenticate = require('../middleware/authenticate');
const { handleUploadError, uploadGroupBackground } = require('../middleware/groupBackgroundUpload');
const createGroupsController = require('../controllers/groups.controller');
const createGroupsService = require('../services/groups.service');

function createGroupsRouter(prisma) {
    const router = express.Router();
    const controller = createGroupsController(createGroupsService(prisma));

    router.use(authenticate);

    router.get('/', controller.listGroups);
    router.post('/', controller.createGroup);
    router.post('/:groupId/join', controller.joinGroup);
    router.get('/:groupId', controller.getGroup);
    router.put(
        '/:groupId/background',
        controller.requireBackgroundMembership,
        uploadGroupBackground,
        handleUploadError,
        controller.updateBackground,
    );
    router.delete('/:groupId/background', controller.removeBackground);
    router.get('/:groupId/members', controller.getMembers);
    router.put('/:groupId/availability', controller.updateAvailability);
    router.get('/:groupId/overlap', controller.getOverlappingSlots);
    router.get('/:groupId/messages', controller.getMessages);
    router.post('/:groupId/messages', controller.createMessage);
    router.delete('/:groupId', controller.deleteGroup);
    router.delete('/:groupId/membership', controller.leaveGroup);

    return router;
}

module.exports = createGroupsRouter;
