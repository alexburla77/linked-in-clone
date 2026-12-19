import { useState, FormEvent } from 'react';
import type { Project } from './types';

type ProjectInput = {
  title: string;
  stack: string;
  url: string;
  description: string;
};

type ProjectsSectionProps = {
  projects: Project[];
  onAdd: (data: ProjectInput) => Promise<void>;
  onEdit: (id: number, data: ProjectInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export function ProjectsSection({ projects, onAdd, onEdit, onDelete }: ProjectsSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [stack, setStack] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editStack, setEditStack] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !stack.trim()) return;

    setSaving(true);
    try {
      await onAdd({
        title: title.trim(),
        stack: stack.trim(),
        url: url.trim(),
        description: description.trim(),
      });
      setTitle('');
      setStack('');
      setUrl('');
      setDescription('');
      setIsAdding(false);
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (item: Project) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditStack(item.stack);
    setEditUrl(item.url || '');
    setEditDescription(item.description || '');
  };

  const handleEditSubmit = async (e: FormEvent, id: number) => {
    e.preventDefault();
    if (!editTitle.trim() || !editStack.trim()) return;

    setSaving(true);
    try {
      await onEdit(id, {
        title: editTitle.trim(),
        stack: editStack.trim(),
        url: editUrl.trim(),
        description: editDescription.trim(),
      });
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section style={{ border: '1px solid #e0e0e0', borderRadius: 8, padding: 16, marginTop: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <strong style={{ fontSize: 15 }}>Проекты</strong>
        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          style={{ border: 'none', background: 'transparent', color: '#0a66c2', cursor: 'pointer', fontSize: 13 }}
        >
          {isAdding ? 'Отмена' : '+ Добавить'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} style={{ marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid #eee' }}>
          <div style={{ marginBottom: 8 }}>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Название проекта"
              style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <input
              type="text"
              value={stack}
              onChange={(e) => setStack(e.target.value)}
              placeholder="Стек (например, React, Node.js, SQLite)"
              style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Ссылка (https://...)"
              style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Краткое описание"
              rows={2}
              style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#0a66c2', color: '#fff', cursor: 'pointer', fontSize: 13 }}
          >
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
        </form>
      )}

      {projects.length === 0 ? (
        <p style={{ margin: 0, fontSize: 13, color: '#666' }}>Проектов пока нет.</p>
      ) : (
        projects.map((item) => (
          <div
            key={item.id}
            style={{ paddingBottom: 10, marginBottom: 10, borderBottom: '1px solid #f0f0f0' }}
          >
            {editingId === item.id ? (
              <form onSubmit={(e) => handleEditSubmit(e, item.id)}>
                <div style={{ marginBottom: 6 }}>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
                  />
                </div>
                <div style={{ marginBottom: 6 }}>
                  <input
                    type="text"
                    value={editStack}
                    onChange={(e) => setEditStack(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
                  />
                </div>
                <div style={{ marginBottom: 6 }}>
                  <input
                    type="url"
                    value={editUrl}
                    onChange={(e) => setEditUrl(e.target.value)}
                    placeholder="https://..."
                    style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
                  />
                </div>
                <div style={{ marginBottom: 8 }}>
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    rows={2}
                    style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="submit"
                    disabled={saving}
                    style={{ padding: '4px 10px', borderRadius: 6, border: 'none', background: '#0a66c2', color: '#fff', cursor: 'pointer', fontSize: 12 }}
                  >
                    Сохранить
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #ccc', background: '#fff', cursor: 'pointer', fontSize: 12 }}
                  >
                    Отмена
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 8 }}>
                  <strong style={{ fontSize: 14 }}>{item.title}</strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => startEditing(item)}
                      style={{ border: 'none', background: 'transparent', color: '#0a66c2', cursor: 'pointer', fontSize: 12 }}
                    >
                      Изм.
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      style={{ border: 'none', background: 'transparent', color: '#999', cursor: 'pointer', fontSize: 12 }}
                    >
                      Удалить
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: '#0a66c2', marginTop: 2 }}>{item.stack}</div>
                {item.url && (
                  <div style={{ fontSize: 12, marginTop: 4 }}>
                    <a href={item.url} target="_blank" rel="noreferrer" style={{ color: '#0a66c2' }}>
                      Открыть ссылку
                    </a>
                  </div>
                )}
                {item.description && (
                  <p style={{ margin: '6px 0 0', fontSize: 13, color: '#555', lineHeight: 1.4 }}>
                    {item.description}
                  </p>
                )}
              </>
            )}
          </div>
        ))
      )}
    </section>
  );
}
