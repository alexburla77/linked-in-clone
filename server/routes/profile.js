const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const profile = db
    .prepare('SELECT id, name, headline, about FROM profile WHERE id = 1')
    .get();
  res.json(profile);
});

router.put('/', requireAuth,  (req, res) => {
  const name = (req.body.name || '').trim();
  const headline = (req.body.headline || '').trim();
  const about = (req.body.about || '').trim();

  if (!name || !headline) {
    return res.status(400).json({ error: 'Имя и заголовок обязательны' });
  }

  db.prepare('UPDATE profile SET name = ?, headline = ?, about = ? WHERE id = 1').run(
    name,
    headline,
    about
  );

  const updated = db
    .prepare('SELECT id, name, headline, about FROM profile WHERE id = 1')
    .get();
  res.json(updated);
});

module.exports = router;
