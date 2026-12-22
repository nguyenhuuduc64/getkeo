function createAuthController(authService) {
    return {
        register: async (req, res) => {
            const result = await authService.register(req.body);
            res.status(201).json(result);
        },

        login: async (req, res) => {
            const result = await authService.login(req.body);
            res.json(result);
        },

        getCurrentUser: async (req, res) => {
            const user = await authService.getCurrentUser(req.userId);
            res.json({ user });
        },

        deleteAccount: async (req, res) => {
            await authService.deleteAccount(req.userId);
            res.sendStatus(204);
        },
    };
}

module.exports = createAuthController;
