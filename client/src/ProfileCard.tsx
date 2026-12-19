import { useState, FormEvent } from 'react';
import type { Profile } from './types';

type ProfileCardProps = {
  profile: Profile;
  onSave: (data: { name: string; headline: string; about: string }) => Promise<void>;
};

export function ProfileCard({ profile, onSave }: ProfileCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [headline, setHeadline] = useState(profile.headline);
  const [about, setAbout] = useState(profile.about);
  const [saving, setSaving] = useState(false);

  const initials = profile.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleOpenEdit = () => {
    setName(profile.name);
    setHeadline(profile.headline);
    setAbout(profile.about);
    setIsEditing(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !headline.trim()) return;

    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        headline: headline.trim(),
        about: about.trim(),
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div
        style={{
          height: 58,
          background: 'linear-gradient(120deg, #0a66c2 0%, #378fe9 60%, #70b5f9 100%)',
        }}
      />

      <div style={{ padding: '0 16px 16px' }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: '#fff',
            border: '3px solid #fff',
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            marginTop: -28,
            marginBottom: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: 20,
            color: '#0a66c2',
            backgroundColor: '#e8f3ff',
          }}
        >
          {initials || 'A'}
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 8 }}>
              <input
                type="text"
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Имя"
              />
            </div>

            <div style={{ marginBottom: 8 }}>
              <input
                type="text"
                className="input-field"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Заголовок (должность)"
              />
            </div>

            <div style={{ marginBottom: 10 }}>
              <textarea
                className="textarea-field"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="О себе"
                rows={3}
              />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Сохранение...' : 'Сохранить'}
              </button>
              <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary">
                Отмена
              </button>
            </div>
          </form>
        ) : (
          <>
            <h2 style={{ margin: '0 0 4px', fontSize: 17 }}>{profile.name}</h2>
            <p style={{ margin: '0 0 10px', fontSize: 13, color: '#666', lineHeight: 1.4 }}>
              {profile.headline}
            </p>
            {profile.about && (
              <p
                style={{
                  margin: '0 0 12px',
                  paddingTop: 10,
                  borderTop: '1px solid #eee',
                  fontSize: 13,
                  color: '#444',
                  lineHeight: 1.45,
                }}
              >
                {profile.about}
              </p>
            )}
            <button
              type="button"
              onClick={handleOpenEdit}
              className="btn-secondary"
              style={{ width: '100%' }}
            >
              Редактировать профиль
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
