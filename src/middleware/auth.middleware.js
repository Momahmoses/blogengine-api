'use strict';

const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const { error } = require('../utils/response');

async function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return error(res, 'Authentication required.', 401);
  try {
    const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    const [user] = await query('SELECT id, email, role, is_active FROM users WHERE id = ?', [decoded.userId]);
    if (!user || !user.is_active) return error(res, 'Account not found.', 401);
    req.user = user;
    next();
  } catch {
    return error(res, 'Invalid or expired token.', 401);
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) return error(res, 'Access denied.', 403);
    next();
  };
}

const optionalAuth = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
      const [user] = await query('SELECT id, email, role FROM users WHERE id = ?', [decoded.userId]);
      if (user) req.user = user;
    } catch {}
  }
  next();
};

module.exports = { authenticate, requireRole, optionalAuth };
