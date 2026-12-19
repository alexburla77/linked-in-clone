const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');


const router = express.Router();

const POST_SELECT_BASE = `
  SELECT
    p.id,
    p.author,
    p.headline,
    p.content,
    p.likes_count AS likesCount,
    p.created_at AS createdAt,
    (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS commentsCount
  FROM posts p
`;

router.get('/', (req, res) => {
  const search = (req.query.search || '').toString().trim();

  if (search) {
    const pattern = `%${search}%`;
    const rows = db
      .prepare(
        `${POST_SELECT_BASE}
         WHERE p.content LIKE ? OR p.author LIKE ?
         ORDER BY p.id DESC`
      )
      .all(pattern, pattern);
    return res.json(rows);
  }

  const rows = db.prepare(`${POST_SELECT_BASE} ORDER BY p.id DESC`).all();
  res.json(rows);
});

router.get('/', (req, res, next) => {
  try {
    const search = (req.query.search || '').toString().trim();

    if (search) {
      const pattern = `%${search}%`;
      const rows = db
        .prepare(
          `${POST_SELECT_BASE}
           WHERE p.content LIKE ? OR p.author LIKE ? OR p.headline LIKE ?
           ORDER BY p.id DESC`
        )
        .all(pattern, pattern, pattern);
      return res.json(rows);
    }

    const rows = db.prepare(`${POST_SELECT_BASE} ORDER BY p.id DESC`).all();
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, (req, res) => {
  const author = (req.body.author || 'Алексей').trim();
  const headline = (req.body.headline || 'Frontend-разработчик').trim();
  const content = (req.body.content || '').trim();

  if (!content) {
    return res.status(400).json({ error: 'Текст поста не может быть пустым' });
  }

  const info = db
    .prepare('INSERT INTO posts (author, headline, content) VALUES (?, ?, ?)')
    .run(author, headline, content);

  const created = db.prepare(`${POST_SELECT_BASE} WHERE p.id = ?`).get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.patch('/:id/like', requireAuth, (req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID поста' });
  }

  const result = db
    .prepare('UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?')
    .run(postId);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Пост не найден' });
  }

  const updated = db.prepare(`${POST_SELECT_BASE} WHERE p.id = ?`).get(postId);
  res.json(updated);
});

router.put('/:id', (req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID поста' });
  }

  const content = (req.body.content || '').trim();
  if (!content) {
    return res.status(400).json({ error: 'Текст поста не может быть пустым' });
  }

  const result = db.prepare('UPDATE posts SET content = ? WHERE id = ?').run(content, postId);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Пост не найден' });
  }

  const updated = db.prepare(`${POST_SELECT_BASE} WHERE p.id = ?`).get(postId);
  res.json(updated);
});

router.delete('/:id', requireAuth, (req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID поста' });
  }

  const result = db.prepare('DELETE FROM posts WHERE id = ?').run(postId);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Пост не найден' });
  }

  res.status(204).send();
});

router.get('/:id/comments', (req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID поста' });
  }

  const rows = db
    .prepare(
      `SELECT id, post_id AS postId, author, content, created_at AS createdAt
       FROM comments
       WHERE post_id = ?
       ORDER BY id ASC`
    )
    .all(postId);

  res.json(rows);
});

router.post('/:id/comments', requireAuth, (req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isInteger(postId) || postId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID поста' });
  }

  const postExists = db.prepare('SELECT id FROM posts WHERE id = ?').get(postId);
  if (!postExists) {
    return res.status(404).json({ error: 'Пост не найден' });
  }

  const author = (req.body.author || 'Алексей').trim();
  const content = (req.body.content || '').trim();
  if (!content) {
    return res.status(400).json({ error: 'Комментарий не может быть пустым' });
  }

  const info = db
    .prepare('INSERT INTO comments (post_id, author, content) VALUES (?, ?, ?)')
    .run(postId, author, content);

  const created = db
    .prepare(
      `SELECT id, post_id AS postId, author, content, created_at AS createdAt
       FROM comments
       WHERE id = ?`
    )
    .get(info.lastInsertRowid);

  res.status(201).json(created);
});

module.exports = router;
