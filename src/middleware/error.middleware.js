'use strict';

const logger = require('../utils/logger');

function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  logger.error({ message: err.message, stack: err.stack, path: req.originalUrl });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Resource already exists.' });
  const status = err.statusCode || 500;
  const message = status === 500 && process.env.NODE_ENV === 'production' ? 'Internal server error.' : err.message;
  res.status(status).json({ success: false, message });
}

module.exports = { notFound, errorHandler };
