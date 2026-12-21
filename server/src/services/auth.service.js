const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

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

module.exports = { createToken, hashPassword, verifyPassword, verifyToken };
