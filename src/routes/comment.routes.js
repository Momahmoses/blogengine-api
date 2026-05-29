'use strict';

const router = require('express').Router();
const { query } = require('../config/database');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { success, created, error, paginated } = require('../utils/response');

router.get('/post/:postId', optionalAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 20;
    const offset = (page - 1) * limit;
    const comments = await query(
      `SELECT c.id, c.content, c.parent_id, c.created_at,
              u.id AS user_id, u.display_name, u.avatar_url
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.post_id = ? AND c.status = 'approved' AND c.parent_id IS NULL
       ORDER BY c.created_at ASC LIMIT ? OFFSET ?`,
      [req.params.postId, limit, offset]
    );
    return paginated(res, comments, { page, limit });
  } catch (err) { next(err); }
});

router.post('/post/:postId', authenticate, async (req, res, next) => {
  try {
    const { content, parent_id } = req.body;
    if (!content?.trim()) return error(res, 'Comment content is required.', 400);
    const status = ['editor', 'admin'].includes(req.user.role) ? 'approved' : 'pending';
    const [result] = await query(
      'INSERT INTO comments (post_id, user_id, content, parent_id, status) VALUES (?, ?, ?, ?, ?)',
      [req.params.postId, req.user.id, content, parent_id || null, status]
    );
    return created(res, { id: result.insertId, content, status }, 'Comment submitted.');
  } catch (err) { next(err); }
});

router.patch('/:id/approve', authenticate, async (req, res, next) => {
  try {
    await query("UPDATE comments SET status = 'approved' WHERE id = ?", [req.params.id]);
    return success(res, {}, 'Comment approved.');
  } catch (err) { next(err); }
});

router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await query('DELETE FROM comments WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    return success(res, {}, 'Comment deleted.');
  } catch (err) { next(err); }
});

module.exports = router;
