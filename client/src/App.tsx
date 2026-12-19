import { useState, useEffect, FormEvent } from 'react';
import { PostCard } from './PostCard';
import { ProfileCard } from './ProfileCard';
import { ExperienceSection } from './ExperienceSection';
import { SkillsSection } from './SkillsSection';
import { ProjectsSection } from './ProjectsSection';
import type { Post, Profile, Experience, Skill, Project } from './types';
import { SplashScreen } from './SplashScreen';
import { AuthScreen, type AuthUser } from './AuthScreen';

const API_BASE = 'http://localhost:4000/api';

const DEFAULT_PROFILE: Profile = {
  id: 1,
  name: 'Алексей',
  headline: 'Frontend-разработчик',
  about: '',
};

export function App() {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('profeed_token'));
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [splashVisible, setSplashVisible] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/profile`)
      .then((res) => (res.ok ? res.json() : DEFAULT_PROFILE))
      .then((data: Profile) => setProfile(data))
      .catch(() => { });

    fetch(`${API_BASE}/experiences`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Experience[]) => setExperiences(data))
      .catch(() => { });

    fetch(`${API_BASE}/skills`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Skill[]) => setSkills(data))
      .catch(() => { });

    fetch(`${API_BASE}/projects`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Project[]) => setProjects(data))
      .catch(() => { });
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const effectiveQuery = search.trim() || selectedSkill.trim();
    const url = effectiveQuery
      ? `${API_BASE}/posts?search=${encodeURIComponent(effectiveQuery)}`
      : `${API_BASE}/posts`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Не удалось загрузить посты');
        return res.json();
      })
      .then((data: Post[]) => setPosts(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [search, selectedSkill]);

  

  const handleSaveProfile = async (data: { name: string; headline: string; about: string }) => {
    setError('');
    const res = await fetch(`${API_BASE}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      setError('Не удалось обновить профиль');
      return;
    }

    const updated: Profile = await res.json();
    setProfile(updated);
  };

  useEffect(() => {
    const minDelay = new Promise((resolve) => setTimeout(resolve, 600));

    const checkSession = token
      ? fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.user) {
            setCurrentUser(data.user);
          } else {
            localStorage.removeItem('profeed_token');
            setToken(null);
          }
        })
        .catch(() => { })
      : Promise.resolve();

    Promise.all([minDelay, checkSession]).finally(() => {
      setSplashVisible(false);
    });
  }, [token]);

  const handleAuthSuccess = (newToken: string, user: AuthUser) => {
    localStorage.setItem('profeed_token', newToken);
    setToken(newToken);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('profeed_token');
    setToken(null);
    setCurrentUser(null);
  };

  const handleAddExperience = async (data: {
    role: string;
    company: string;
    period: string;
    description: string;
  }) => {
    setError('');
    const res = await fetch(`${API_BASE}/experiences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      setError('Не удалось добавить опыт работы');
      return;
    }

    const created: Experience = await res.json();
    setExperiences((prev) => [created, ...prev]);
  };

  const handleDeleteExperience = async (id: number) => {
    setError('');
    const res = await fetch(`${API_BASE}/experiences/${id}`, { method: 'DELETE' });

    if (!res.ok) {
      setError('Не удалось удалить запись опыта');
      return;
    }

    setExperiences((prev) => prev.filter((item) => item.id !== id));
  };

  const handleEditExperience = async (
    id: number,
    data: { role: string; company: string; period: string; description: string }
  ) => {
    setError('');
    const res = await fetch(`${API_BASE}/experiences/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      setError('Не удалось обновить запись опыта');
      return;
    }

    const updated: Experience = await res.json();
    setExperiences((prev) => prev.map((item) => (item.id === id ? updated : item)));
  };

  const handleAddSkill = async (name: string) => {
    setError('');
    const res = await fetch(`${API_BASE}/skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });

    if (!res.ok) {
      setError('Не удалось добавить навык');
      return;
    }

    const saved: Skill = await res.json();
    setSkills((prev) => (prev.some((item) => item.id === saved.id) ? prev : [...prev, saved]));
  };

  const handleDeleteSkill = async (id: number) => {
    setError('');
    const res = await fetch(`${API_BASE}/skills/${id}`, { method: 'DELETE' });

    if (!res.ok) {
      setError('Не удалось удалить навык');
      return;
    }

    setSkills((prev) => prev.filter((item) => item.id !== id));
  };

  const handleEditSkill = async (id: number, newName: string) => {
    setError('');
    const previousSkill = skills.find((item) => item.id === id);

    const res = await fetch(`${API_BASE}/skills/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || 'Не удалось обновить навык');
      return;
    }

    const updated: Skill = await res.json();
    setSkills((prev) => prev.map((item) => (item.id === id ? updated : item)));

    if (previousSkill && selectedSkill.toLowerCase() === previousSkill.name.toLowerCase()) {
      setSelectedSkill(updated.name);
    }
  };

  const handleEndorseSkill = async (id: number) => {
    setError('');
    const res = await fetch(`${API_BASE}/skills/${id}/endorse`, { method: 'PATCH' });

    if (!res.ok) {
      setError('Не удалось подтвердить навык');
      return;
    }

    const updated: Skill = await res.json();
    setSkills((prev) => prev.map((item) => (item.id === id ? updated : item)));
  };

  const handleAddProject = async (data: {
    title: string;
    stack: string;
    url: string;
    description: string;
  }) => {
    setError('');
    const res = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || 'Не удалось добавить проект');
      return;
    }

    const created: Project = await res.json();
    setProjects((prev) => [created, ...prev]);
  };

  const handleDeleteProject = async (id: number) => {
    setError('');
    const res = await fetch(`${API_BASE}/projects/${id}`, { method: 'DELETE' });

    if (!res.ok) {
      setError('Не удалось удалить проект');
      return;
    }

    setProjects((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    setError('');
    try {
      const res = await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: profile.name,
          headline: profile.headline,
          content: trimmed,
        }),
      });

      if (!res.ok) throw new Error('Не удалось сохранить пост');
      const created: Post = await res.json();

      setPosts((prev) => [created, ...prev]);
      setContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка отправки');
    }
  };

  const handleLike = async (id: number) => {
    setError('');
    try {
      const res = await fetch(`${API_BASE}/posts/${id}/like`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Не удалось поставить лайк');
      const updated: Post = await res.json();

      setPosts((prev) => prev.map((post) => (post.id === id ? updated : post)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка лайка');
    }
  };

  const handleEdit = async (id: number, newContent: string) => {
    setError('');
    try {
      const res = await fetch(`${API_BASE}/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newContent }),
      });

      if (!res.ok) throw new Error('Не удалось обновить пост');
      const updated: Post = await res.json();

      setPosts((prev) => prev.map((post) => (post.id === id ? updated : post)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка редактирования');
    }
  };

  const handleDelete = async (id: number) => {
    setError('');
    try {
      const res = await fetch(`${API_BASE}/posts/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Не удалось удалить пост');

      setPosts((prev) => prev.filter((post) => post.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления');
    }
  };

  const handleCommentsChange = (postId: number, delta: number) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, commentsCount: Math.max(0, post.commentsCount + delta) }
          : post
      )
    );
  };

  const handleEditProject = async (
    id: number,
    data: { title: string; stack: string; url: string; description: string }
  ) => {
    setError('');
    const res = await fetch(`${API_BASE}/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || 'Не удалось обновить проект');
      return;
    }

    const updated: Project = await res.json();
    setProjects((prev) => prev.map((item) => (item.id === id ? updated : item)));
  };


  const userInitials = profile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
    <SplashScreen visible={splashVisible} />
    {!splashVisible && !currentUser ? (
      <AuthScreen apiBase={API_BASE} onSuccess={handleAuthSuccess} />
    ) : (
          <div>
            <header className="navbar">
              <div className="navbar-inner">
                <div
                  className="brand"
                  onClick={() => {
                    setSearch('');
                    setSelectedSkill('');
                  }}
                  title="Сбросить фильтры и вернуться в ленту"
                >
                  <div className="brand-logo">in</div>
                  <span className="brand-title">ProFeed</span>
                  <span className="brand-badge">Portfolio</span>
                </div>

                <div className="search-box">
                  <span className="search-icon">🔍</span>
                  <input
                    type="text"
                    className="search-input"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Поиск по постам, авторам и навыкам..."
                  />
                  {search && (
                    <button
                      type="button"
                      className="search-clear"
                      onClick={() => setSearch('')}
                      aria-label="Очистить поиск"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className="nav-user">
                  <div className="nav-avatar">{userInitials || 'A'}</div>
                  <div className="nav-user-info">
                    <span className="nav-user-name">{currentUser?.displayName || profile.name}</span>
                    <span className="nav-user-role">{currentUser?.headline || profile.headline}</span>
                  </div>
                  {currentUser && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleLogout}
                    >
                      Выйти
                    </button>
                  )}
                </div>
              </div>
            </header>

            <div className="page-container">
              <div className="sidebar">
                <ProfileCard profile={profile} onSave={handleSaveProfile} />
                <ExperienceSection
                  experiences={experiences}
                  onAdd={handleAddExperience}
                  onDelete={handleDeleteExperience}
                  onEdit={handleEditExperience}
                />
                <SkillsSection
                  skills={skills}
                  selectedSkill={selectedSkill}
                  onSelectSkill={setSelectedSkill}
                  onAdd={handleAddSkill}
                  onEdit={handleEditSkill}
                  onDelete={handleDeleteSkill}
                  onEndorse={handleEndorseSkill}
                />
                <ProjectsSection
                  projects={projects}
                  onAdd={handleAddProject}
                  onEdit={handleEditProject}
                  onDelete={handleDeleteProject}
                />
              </div>

              <main>
                <form onSubmit={handleSubmit} className="card" style={{ marginBottom: 16 }}>
                  <textarea
                    className="textarea-field"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Поделитесь мыслями, статьёй или прогрессом по проекту..."
                    rows={3}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                    <button type="submit" disabled={!content.trim()} className="btn-primary">
                      Опубликовать
                    </button>
                  </div>
                </form>

                {(selectedSkill || search.trim()) && (
                  <div className="filter-banner">
                    <span>
                      Показаны посты по запросу: <strong>{search.trim() || selectedSkill}</strong>
                    </span>
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => {
                        setSearch('');
                        setSelectedSkill('');
                      }}
                    >
                      Сбросить фильтр
                    </button>
                  </div>
                )}

                {error && (
                  <div
                    className="card"
                    style={{ borderLeft: '4px solid #cc1016', color: '#cc1016', marginBottom: 14 }}
                  >
                    {error}
                  </div>
                )}

                {loading && <p style={{ color: '#666', textAlign: 'center' }}>Загрузка постов...</p>}

                {!loading && posts.length === 0 && (
                  <div className="card" style={{ textAlign: 'center', color: '#666', padding: 28 }}>
                    Постов не найдено. Попробуйте изменить запрос или опубликуйте первую запись!
                  </div>
                )}

                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUserName={profile.name}
                    onCommentsChange={handleCommentsChange}
                    onLike={handleLike}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </main>
            </div>
          </div>
    )}
    </>
    
  );

}

export default App;
