'use strict';

const router = require('express').Router();
const { query } = require('../config/database');
const { authenticate } = require('../middleware/auth.middleware');
const { success, created, error } = require('../utils/response');
const slugify = require('slug');

router.get('/', async (req, res, next) => {
  try {
    const tags = await query('SELECT id, name, slug FROM tags ORDER BY name');
    return success(res, tags);
  } catch (err) { next(err); }
});

router.post('/', authenticate, async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return error(res, 'Tag name is required.', 400);
    const slug = slugify(name, { lower: true });
    const [result] = await query(
      'INSERT IGNORE INTO tags (name, slug) VALUES (?, ?)',
      [name, slug]
    );
    return created(res, { id: result.insertId, name, slug });
  } catch (err) { next(err); }
});

module.exports = router;
