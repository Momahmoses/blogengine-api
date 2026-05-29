'use strict';

const router = require('express').Router();
const { query } = require('../config/database');
const { authenticate, requireRole } = require('../middleware/auth.middleware');
const { success, created, error } = require('../utils/response');
const slugify = require('slug');

router.get('/', async (req, res, next) => {
  try {
    const cats = await query('SELECT id, name, slug, description FROM categories ORDER BY name');
    return success(res, cats);
  } catch (err) { next(err); }
});

router.post('/', authenticate, requireRole('editor', 'admin'), async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return error(res, 'Name is required.', 400);
    const slug = slugify(name, { lower: true });
    const [result] = await query(
      'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)',
      [name, slug, description]
    );
    return created(res, { id: result.insertId, name, slug, description });
  } catch (err) { next(err); }
});

module.exports = router;
