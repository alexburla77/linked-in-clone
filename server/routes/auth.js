const crypto = require('crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, originalHash] = (storedHash || '').split(':');
  if (!salt || !originalHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHash, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function createToken(user) {
  return jwt.sign(
    { userId: user.id, username: user.username },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Регистрация
router.post('/register', (req, res, next) => {
  try {
    const username = (req.body.username || '').trim().toLowerCase();
    const password = req.body.password || '';
    const displayName = (req.body.displayName || username).trim();

    if (username.length < 3 || password.length < 6) {
      return res.status(400).json({
        error: 'Логин — минимум 3 символа, пароль — минимум 6 символов',
      });
    }

    const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (exists) {
      return res.status(409).json({ error: 'Такой логин уже занят' });
    }

    const passwordHash = hashPassword(password);
    const info = db
      .prepare('INSERT INTO users (username, password_hash, display_name) VALUES (?, ?, ?)')
      .run(username, passwordHash, displayName);

    const user = db
      .prepare('SELECT id, username, display_name AS displayName, headline FROM users WHERE id = ?')
      .get(info.lastInsertRowid);

    const token = createToken(user);
    res.status(201).json({ token, user });
  } catch (err) {
    next(err);
  }
});

// Вход по логину и паролю
router.post('/login', (req, res, next) => {
  try {
    const username = (req.body.username || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!username || !password) {
      return res.status(400).json({ error: 'Введите логин и пароль' });
    }

    const row = db
      .prepare('SELECT id, username, password_hash, display_name AS displayName, headline FROM users WHERE username = ?')
      .get(username);

    if (!row || !verifyPassword(password, row.password_hash)) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const user = {
      id: row.id,
      username: row.username,
      displayName: row.displayName,
      headline: row.headline,
    };

    const token = createToken(user);
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
});

// Проверка текущего пользователя по токену
router.get('/me', requireAuth, (req, res) => {
  const user = db
    .prepare('SELECT id, username, display_name AS displayName, headline FROM users WHERE id = ?')
    .get(req.user.userId);

  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден' });
  }
  res.json({ user });
});

module.exports = router;
