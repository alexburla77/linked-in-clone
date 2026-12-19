const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function isValidHttpUrl(rawUrl) {
  if (!rawUrl) return true;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

router.get('/', (req, res, next) => {
  try {
    const rows = db
      .prepare('SELECT id, title, stack, url, description FROM projects ORDER BY id DESC')
      .all();
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, (req, res, next) => {
  try {
    const title = (req.body.title || '').trim();
    const stack = (req.body.stack || '').trim();
    const url = (req.body.url || '').trim();
    const description = (req.body.description || '').trim();

    if (!title || !stack) {
      return res.status(400).json({ error: 'Укажите название проекта и стек' });
    }

    if (!isValidHttpUrl(url)) {
      return res.status(400).json({ error: 'Ссылка должна начинаться с http:// или https://' });
    }

    const info = db
      .prepare('INSERT INTO projects (title, stack, url, description) VALUES (?, ?, ?, ?)')
      .run(title, stack, url, description);

    const created = db
      .prepare('SELECT id, title, stack, url, description FROM projects WHERE id = ?')
      .get(info.lastInsertRowid);

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});


router.put('/:id', requireAuth, (req, res, next) => {
  try {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({ error: 'Некорректный ID проекта' });
    }

    const title = (req.body.title || '').trim();
    const stack = (req.body.stack || '').trim();
    const url = (req.body.url || '').trim();
    const description = (req.body.description || '').trim();

    if (!title || !stack) {
      return res.status(400).json({ error: 'Укажите название проекта и стек' });
    }

    if (!isValidHttpUrl(url)) {
      return res.status(400).json({ error: 'Ссылка должна начинаться с http:// или https://' });
    }

    const result = db
      .prepare(
        'UPDATE projects SET title = ?, stack = ?, url = ?, description = ? WHERE id = ?'
      )
      .run(title, stack, url, description, projectId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Проект не найден' });
    }

    const updated = db
      .prepare('SELECT id, title, stack, url, description FROM projects WHERE id = ?')
      .get(projectId);

    res.json(updated);
  } catch (err) {
    next(err);
  }
});


router.delete('/:id', requireAuth, (req, res, next) => {
  try {
    const projectId = Number(req.params.id);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({ error: 'Некорректный ID проекта' });
    }

    const result = db.prepare('DELETE FROM projects WHERE id = ?').run(projectId);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Проект не найден' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
