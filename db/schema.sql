CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  headline TEXT NOT NULL,
  about TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS experiences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  period TEXT NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  endorsements_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  stack TEXT NOT NULL,
  url TEXT,
  description TEXT
);

CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author TEXT NOT NULL,
  headline TEXT,
  content TEXT NOT NULL,
  likes_count INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL,
  author TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

INSERT OR IGNORE INTO profile (id, name, headline, about)
VALUES (
  1,
  'Алексей',
  'Frontend-разработчик',
  'Разрабатываю веб-приложения на React, TypeScript и Node.js.'
);

INSERT INTO experiences (role, company, period, description)
SELECT 'Frontend-разработчик', 'Freelance / Pet-проекты', '2025 — н.в.', 'Верстка, React, TypeScript, REST API и SQLite.'
WHERE NOT EXISTS (SELECT 1 FROM experiences);

INSERT OR IGNORE INTO skills (name, endorsements_count)
VALUES ('React', 3), ('TypeScript', 2), ('Node.js', 2), ('SQLite', 1);

INSERT INTO projects (title, stack, url, description)
SELECT
  'ProFeed (LinkedIn-клон)',
  'React, TypeScript, Express, SQLite',
  'https://github.com/alexburla77',
  'Лента постов с поиском, комментариями, лайками, профилем, опытом и навыками.'
WHERE NOT EXISTS (SELECT 1 FROM projects);

INSERT INTO posts (author, headline, content, likes_count)
SELECT 'Алексей', 'Frontend-разработчик', 'Собираю свой первый клон LinkedIn: база и верстка готовы.', 1
WHERE NOT EXISTS (SELECT 1 FROM posts);

INSERT INTO comments (post_id, author, content)
SELECT 1, 'Мария', 'Крутой прогресс! Отлично, что посты уже сохраняются.'
WHERE NOT EXISTS (SELECT 1 FROM comments);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  headline TEXT NOT NULL DEFAULT 'Frontend-разработчик',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
