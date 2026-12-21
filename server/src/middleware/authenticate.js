const { verifyToken } = require('../services/auth.service');

function authenticate(req, res, next) {
    const header = req.get('authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) {
        return res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục.' });
    }

    try {
        const claims = verifyToken(token);
        req.userId = claims.sub;
        return next();
    } catch {
        return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
    }
}

module.exports = authenticate;
