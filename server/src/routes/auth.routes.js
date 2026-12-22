const express = require('express');
const authenticate = require('../middleware/authenticate');
const createAuthController = require('../controllers/auth.controller');
const { createAuthService } = require('../services/auth.service');

function createAuthRouter(prisma) {
    const router = express.Router();
    const controller = createAuthController(createAuthService(prisma));

    router.post('/register', controller.register);
    router.post('/login', controller.login);
    router.get('/me', authenticate, controller.getCurrentUser);
    router.delete('/me', authenticate, controller.deleteAccount);

    return router;
}

module.exports = createAuthRouter;
