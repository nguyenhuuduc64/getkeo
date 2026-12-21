function errorHandler(error, _req, res, _next) {
    if (res.headersSent) return;
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) console.error(error);
    res.status(status).json({
        error: status === 500 ? 'Đã xảy ra lỗi máy chủ.' : error.message,
    });
}

module.exports = errorHandler;
