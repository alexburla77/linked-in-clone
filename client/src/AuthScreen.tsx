import { useState, type FormEvent } from 'react';

export type AuthUser = {
  id: number;
  username: string;
  displayName: string;
  headline: string;
};

type AuthScreenProps = {
  apiBase: string;
  onSuccess: (token: string, user: AuthUser) => void;
};

export function AuthScreen({ apiBase, onSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { username, password }
          : { username, password, displayName };

      const res = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Ошибка авторизации');
        return;
      }

      onSuccess(data.token, data.user);
    } catch {
      setError('Сервер недоступен');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div className="brand-logo">in</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20 }}>ProFeed</h1>
            <div style={{ fontSize: 12.5, color: '#666' }}>
              {mode === 'login' ? 'Войдите в свой аккаунт' : 'Создайте аккаунт'}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 10 }}>
            <input
              type="text"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Логин"
              autoComplete="username"
            />
          </div>

          {mode === 'register' && (
            <div style={{ marginBottom: 10 }}>
              <input
                type="text"
                className="input-field"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Имя для профиля"
              />
            </div>
          )}

          <div style={{ marginBottom: 12 }}>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Пароль (мин. 6 символов)"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {error && (
            <div style={{ color: '#cc1016', fontSize: 13, marginBottom: 10 }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={submitting}
            style={{ width: '100%' }}
          >
            {submitting
              ? 'Подождите...'
              : mode === 'login'
                ? 'Войти'
                : 'Зарегистрироваться'}
          </button>
        </form>

        <div style={{ marginTop: 14, textAlign: 'center', fontSize: 13, color: '#666' }}>
          {mode === 'login' ? (
            <>
              Нет аккаунта?{' '}
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
              >
                Регистрация
              </button>
            </>
          ) : (
            <>
              Уже есть аккаунт?{' '}
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                Войти
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
