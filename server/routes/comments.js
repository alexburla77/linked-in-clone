const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.delete('/:id', requireAuth, (req, res) => {
  const commentId = Number(req.params.id);
  if (!Number.isInteger(commentId) || commentId <= 0) {
    return res.status(400).json({ error: 'Некорректный ID комментария' });
  }

  const result = db.prepare('DELETE FROM comments WHERE id = ?').run(commentId);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Комментарий не найден' });
  }

  res.status(204).send();
});

module.exports = router;
