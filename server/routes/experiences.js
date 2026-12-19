const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT id, role, company, period, description FROM experiences ORDER BY id DESC')
    .all();
  res.json(rows);
});

router.post('/', requireAuth, (req, res) => {
  const role = (req.body.role || '').trim();
  const company = (req.body.company || '').trim();
  const period = (req.body.period || '').trim();
  const description = (req.body.description || '').trim();

  if (!role || !company || !period) {
    return res.status(400).json({ error: 'Укажите должность, компанию и период' });
  }

  const info = db
    .prepare('INSERT INTO experiences (role, company, period, description) VALUES (?, ?, ?, ?)')
    .run(role, company, period, description);

  const created = db
    .prepare('SELECT id, role, company, period, description FROM experiences WHERE id = ?')
    .get(info.lastInsertRowid);

  res.status(201).json(created);
});

router.put('/:id', requireAuth, (req, res) => {
  const expId = Number(req.params.id);
  if (!Number.isInteger(expId) || expId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID записи' });
  }

  const role = (req.body.role || '').trim();
  const company = (req.body.company || '').trim();
  const period = (req.body.period || '').trim();
  const description = (req.body.description || '').trim();

  if (!role || !company || !period) {
    return res.status(400).json({ error: 'Укажите должность, компанию и период' });
  }

  const result = db
    .prepare(
      'UPDATE experiences SET role = ?, company = ?, period = ?, description = ? WHERE id = ?'
    )
    .run(role, company, period, description, expId);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Запись не найдена' });
  }

  const updated = db
    .prepare('SELECT id, role, company, period, description FROM experiences WHERE id = ?')
    .get(expId);

  res.json(updated);
});

router.delete('/:id', requireAuth, (req, res) => {
  const expId = Number(req.params.id);
  if (!Number.isInteger(expId) || expId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID записи' });
  }

  const result = db.prepare('DELETE FROM experiences WHERE id = ?').run(expId);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Запись не найдена' });
  }

  res.status(204).send();
});

module.exports = router;
