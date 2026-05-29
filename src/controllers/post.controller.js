'use strict';

const PostModel = require('../models/post.model');
const { success, created, error, paginated } = require('../utils/response');

async function createPost(req, res, next) {
  try {
    const { title, content, excerpt, category_id, status, meta_title, meta_description, featured_image, tag_ids } = req.body;
    const postId = await PostModel.create({
      authorId: req.user.id, categoryId: category_id, title, content,
      excerpt, status, metaTitle: meta_title, metaDescription: meta_description, featuredImage: featured_image,
    });
    if (tag_ids?.length) await PostModel.syncTags(postId, tag_ids);
    const post = await PostModel.findById(postId);
    return created(res, post, 'Post created.');
  } catch (err) { next(err); }
}

async function getPostBySlug(req, res, next) {
  try {
    const post = await PostModel.findBySlug(req.params.slug);
    if (!post) return error(res, 'Post not found.', 404);
    return success(res, post);
  } catch (err) { next(err); }
}

async function listPosts(req, res, next) {
  try {
    const { category, tag, author, search, page = 1, limit = 10 } = req.query;
    const lim = Math.min(parseInt(limit) || 10, 50);
    const offset = (parseInt(page) - 1) * lim;
    const posts = await PostModel.list({ categoryId: category, tagId: tag, authorId: author, search, limit: lim, offset });
    return paginated(res, posts, { page: parseInt(page), limit: lim });
  } catch (err) { next(err); }
}

async function updatePost(req, res, next) {
  try {
    const updated = await PostModel.update(parseInt(req.params.id), req.user.id, req.body);
    if (!updated) return error(res, 'Post not found or not owned by you.', 404);
    if (req.body.tag_ids !== undefined) await PostModel.syncTags(parseInt(req.params.id), req.body.tag_ids);
    const post = await PostModel.findById(parseInt(req.params.id));
    return success(res, post, 'Post updated.');
  } catch (err) { next(err); }
}

async function deletePost(req, res, next) {
  try {
    const deleted = await PostModel.softDelete(parseInt(req.params.id), req.user.id);
    if (!deleted) return error(res, 'Post not found or not owned by you.', 404);
    return success(res, {}, 'Post deleted.');
  } catch (err) { next(err); }
}

module.exports = { createPost, getPostBySlug, listPosts, updatePost, deletePost };
