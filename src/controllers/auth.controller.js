'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const { success, created, error } = require('../utils/response');

const sign = (userId, role) =>
  jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

async function register(req, res, next) {
  try {
    const { email, password, display_name, role = 'author' } = req.body;
    const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return error(res, 'Email already registered.', 409);
    const hash = await bcrypt.hash(password, 12);
    const [result] = await query(
      'INSERT INTO users (email, password_hash, display_name, role) VALUES (?, ?, ?, ?)',
      [email, hash, display_name, role]
    );
    const user = { id: result.insertId, email, display_name, role };
    return created(res, { user, token: sign(user.id, user.role) }, 'Account created.');
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const [user] = await query('SELECT * FROM users WHERE email = ? AND is_active = 1', [email]);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return error(res, 'Invalid credentials.', 401);
    }
    const { password_hash, ...safe } = user;
    return success(res, { user: safe, token: sign(user.id, user.role) }, 'Login successful.');
  } catch (err) { next(err); }
}

async function getMe(req, res, next) {
  try {
    const [user] = await query(
      'SELECT id, email, display_name, role, bio, avatar_url, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    return success(res, user);
  } catch (err) { next(err); }
}

module.exports = { register, login, getMe };
