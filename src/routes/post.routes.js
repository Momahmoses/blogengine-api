'use strict';

const router = require('express').Router();
const ctrl = require('../controllers/post.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');

router.get('/', optionalAuth, ctrl.listPosts);
router.get('/:slug', optionalAuth, ctrl.getPostBySlug);
router.post('/', authenticate, ctrl.createPost);
router.patch('/:id', authenticate, ctrl.updatePost);
router.delete('/:id', authenticate, ctrl.deletePost);

module.exports = router;
