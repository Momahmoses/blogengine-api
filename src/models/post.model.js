'use strict';

const { query, getConnection } = require('../config/database');
const slugify = require('slug');

class PostModel {
  async create({ authorId, title, content, excerpt, categoryId, status = 'draft', metaTitle, metaDescription, featuredImage }) {
    const postSlug = slugify(title, { lower: true });
    const conn = await getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        `INSERT INTO posts (author_id, category_id, title, slug, content, excerpt, status, meta_title, meta_description, featured_image)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [authorId, categoryId, title, postSlug, content, excerpt, status, metaTitle || title, metaDescription || excerpt, featuredImage]
      );
      await conn.commit();
      return result.insertId;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async findById(id) {
    const rows = await query(
      `SELECT p.*, u.display_name AS author_name, u.avatar_url AS author_avatar,
              c.name AS category_name, c.slug AS category_slug
       FROM posts p
       JOIN users u ON p.author_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ? AND p.is_deleted = 0`,
      [id]
    );
    if (!rows.length) return null;
    const post = rows[0];
    post.tags = await query(
      `SELECT t.id, t.name, t.slug FROM post_tags pt JOIN tags t ON pt.tag_id = t.id WHERE pt.post_id = ?`,
      [id]
    );
    return post;
  }

  async findBySlug(slug) {
    const rows = await query(
      `SELECT p.*, u.display_name AS author_name, u.avatar_url AS author_avatar,
              c.name AS category_name
       FROM posts p
       JOIN users u ON p.author_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.slug = ? AND p.status = 'published' AND p.is_deleted = 0`,
      [slug]
    );
    if (!rows.length) return null;
    await query(`UPDATE posts SET view_count = view_count + 1 WHERE id = ?`, [rows[0].id]);
    rows[0].tags = await query(
      `SELECT t.id, t.name, t.slug FROM post_tags pt JOIN tags t ON pt.tag_id = t.id WHERE pt.post_id = ?`,
      [rows[0].id]
    );
    return rows[0];
  }

  async list({ categoryId, tagId, authorId, status = 'published', search, limit = 10, offset = 0 }) {
    let sql = `SELECT p.id, p.title, p.slug, p.excerpt, p.status, p.view_count,
                      p.featured_image, p.created_at, p.published_at,
                      u.display_name AS author_name,
                      c.name AS category_name
               FROM posts p
               JOIN users u ON p.author_id = u.id
               LEFT JOIN categories c ON p.category_id = c.id
               WHERE p.is_deleted = 0 AND p.status = ?`;
    const params = [status];

    if (categoryId) { sql += ' AND p.category_id = ?'; params.push(categoryId); }
    if (authorId) { sql += ' AND p.author_id = ?'; params.push(authorId); }
    if (search) { sql += ' AND (p.title LIKE ? OR p.content LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (tagId) {
      sql += ' AND EXISTS (SELECT 1 FROM post_tags WHERE post_id = p.id AND tag_id = ?)';
      params.push(tagId);
    }

    sql += ' ORDER BY p.published_at DESC, p.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    return query(sql, params);
  }

  async update(id, authorId, fields) {
    const allowed = ['title', 'content', 'excerpt', 'category_id', 'status', 'meta_title', 'meta_description', 'featured_image'];
    const updates = [];
    const vals = [];
    for (const [k, v] of Object.entries(fields)) {
      if (allowed.includes(k) && v !== undefined) {
        updates.push(`${k} = ?`);
        vals.push(v);
        if (k === 'status' && v === 'published') { updates.push('published_at = NOW()'); }
      }
    }
    if (!updates.length) return false;
    vals.push(id, authorId);
    const [result] = await query(
      `UPDATE posts SET ${updates.join(', ')}, updated_at = NOW() WHERE id = ? AND author_id = ?`,
      vals
    );
    return result.affectedRows > 0;
  }

  async syncTags(postId, tagIds) {
    const conn = await getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute('DELETE FROM post_tags WHERE post_id = ?', [postId]);
      if (tagIds?.length) {
        await Promise.all(tagIds.map((tid) =>
          conn.execute('INSERT IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)', [postId, tid])
        ));
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async softDelete(id, authorId) {
    const [result] = await query(
      'UPDATE posts SET is_deleted = 1, updated_at = NOW() WHERE id = ? AND author_id = ?',
      [id, authorId]
    );
    return result.affectedRows > 0;
  }
}

module.exports = new PostModel();
