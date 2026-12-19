require('dotenv').config();
const express = require('express');
const cors = require('cors');

const profileRouter = require('./routes/profile');
const experiencesRouter = require('./routes/experiences');
const postsRouter = require('./routes/posts');
const skillsRouter = require('./routes/skills');
const commentsRouter = require('./routes/comments');
const projectsRouter = require('./routes/projects');
const authRouter = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: '100kb' }));

app.use('/api/profile', profileRouter);
app.use('/api/experiences', experiencesRouter);
app.use('/api/posts', postsRouter);
app.use('/api/skills', skillsRouter);
app.use('/api/comments', commentsRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/auth', authRouter);

// Обработка ошибок парсинга JSON и прочих ошибок сервера
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Некорректный формат JSON в запросе' });
  }

  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});
