'use strict';

const router = require('express').Router();
const { query } = require('../config/database');
const { authenticate } = require('../middleware/auth.middleware');
const { success, created, error } = require('../utils/response');

router.get('/', authenticate, async (req, res, next) => {
  try {
    const media = await query(
      'SELECT id, filename, url, mime_type, size_bytes, created_at FROM media WHERE uploaded_by = ? ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );
    return success(res, media);
  } catch (err) { next(err); }
});

router.post('/', authenticate, async (req, res, next) => {
  try {
    const { filename, url, mime_type, size_bytes, alt_text } = req.body;
    if (!filename || !url) return error(res, 'filename and url are required.', 400);
    const [result] = await query(
      'INSERT INTO media (uploaded_by, filename, url, mime_type, size_bytes, alt_text) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, filename, url, mime_type, size_bytes, alt_text]
    );
    return created(res, { id: result.insertId, filename, url, mime_type }, 'Media registered.');
  } catch (err) { next(err); }
});

router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await query('DELETE FROM media WHERE id = ? AND uploaded_by = ?', [req.params.id, req.user.id]);
    return success(res, {}, 'Media deleted.');
  } catch (err) { next(err); }
});

module.exports = router;
