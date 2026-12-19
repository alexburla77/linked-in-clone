const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const SKILL_SELECT_BASE = `
  SELECT id, name, endorsements_count AS endorsementsCount
  FROM skills
`;

router.get('/', (req, res) => {
  const rows = db.prepare(`${SKILL_SELECT_BASE} ORDER BY id ASC`).all();
  res.json(rows);
});

router.post('/', requireAuth, (req, res) => {
  const name = (req.body.name || '').trim();
  if (!name) {
    return res.status(400).json({ error: 'Название навыка не может быть пустым' });
  }

  const existing = db
    .prepare(`${SKILL_SELECT_BASE} WHERE LOWER(name) = LOWER(?)`)
    .get(name);
  if (existing) {
    return res.status(200).json(existing);
  }

  const info = db.prepare('INSERT INTO skills (name) VALUES (?)').run(name);
  const created = db
    .prepare(`${SKILL_SELECT_BASE} WHERE id = ?`)
    .get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.put('/:id', requireAuth, (req, res) => {
  const skillId = Number(req.params.id);
  if (!Number.isInteger(skillId) || skillId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID навыка' });
  }

  const name = (req.body.name || '').trim();
  if (!name) {
    return res.status(400).json({ error: 'Название навыка не может быть пустым' });
  }

  const duplicate = db
    .prepare(`${SKILL_SELECT_BASE} WHERE LOWER(name) = LOWER(?) AND id != ?`)
    .get(name, skillId);

  if (duplicate) {
    return res.status(409).json({ error: 'Такой навык уже существует' });
  }

  const result = db.prepare('UPDATE skills SET name = ? WHERE id = ?').run(name, skillId);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Навык не найден' });
  }

  const updated = db.prepare(`${SKILL_SELECT_BASE} WHERE id = ?`).get(skillId);
  res.json(updated);
});

router.patch('/:id/endorse', requireAuth, (req, res) => {
  const skillId = Number(req.params.id);
  if (!Number.isInteger(skillId) || skillId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID навыка' });
  }

  const result = db
    .prepare('UPDATE skills SET endorsements_count = endorsements_count + 1 WHERE id = ?')
    .run(skillId);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Навык не найден' });
  }

  const updated = db.prepare(`${SKILL_SELECT_BASE} WHERE id = ?`).get(skillId);
  res.json(updated);
});

router.delete('/:id', requireAuth, (req, res) => {
  const skillId = Number(req.params.id);
  if (!Number.isInteger(skillId) || skillId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID навыка' });
  }

  const result = db.prepare('DELETE FROM skills WHERE id = ?').run(skillId);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Навык не найден' });
  }

  res.status(204).send();
});

module.exports = router;
