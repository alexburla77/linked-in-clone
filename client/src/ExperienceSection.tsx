import { useState, FormEvent } from 'react';
import type { Experience } from './types';

type ExperienceInput = {
  role: string;
  company: string;
  period: string;
  description: string;
};

type ExperienceSectionProps = {
  experiences: Experience[];
  onAdd: (data: ExperienceInput) => Promise<void>;
  onEdit: (id: number, data: ExperienceInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export function ExperienceSection({ experiences, onAdd, onEdit, onDelete }: ExperienceSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [period, setPeriod] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editRole, setEditRole] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editPeriod, setEditPeriod] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const handleAddSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!role.trim() || !company.trim() || !period.trim()) return;

    setSaving(true);
    try {
      await onAdd({
        role: role.trim(),
        company: company.trim(),
        period: period.trim(),
        description: description.trim(),
      });
      setRole('');
      setCompany('');
      setPeriod('');
      setDescription('');
      setIsAdding(false);
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (item: Experience) => {
    setEditingId(item.id);
    setEditRole(item.role);
    setEditCompany(item.company);
    setEditPeriod(item.period);
    setEditDescription(item.description || '');
  };

  const handleEditSubmit = async (e: FormEvent, id: number) => {
    e.preventDefault();
    if (!editRole.trim() || !editCompany.trim() || !editPeriod.trim()) return;

    setSaving(true);
    try {
      await onEdit(id, {
        role: editRole.trim(),
        company: editCompany.trim(),
        period: editPeriod.trim(),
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
        <strong style={{ fontSize: 15 }}>Опыт работы</strong>
        <button
          type="button"
          className="btn-link"
          onClick={() => setIsAdding((prev) => !prev)}
          // style={{ border: 'none', background: 'transparent', color: '#0a66c2', cursor: 'pointer', fontSize: 13 }}
        >
          {isAdding ? 'Отмена' : '+ Добавить'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddSubmit} style={{ marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid #eee' }}>
          <div style={{ marginBottom: 8 }}>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Должность (например, Frontend-разработчик)"
              style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Компания или проект"
              style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <input
              type="text"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="Период (например, 2024 — 2026)"
              style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Кратко о задачах и стеке"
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

      {experiences.length === 0 ? (
        <p style={{ margin: 0, fontSize: 13, color: '#666' }}>Записей пока нет.</p>
      ) : (
        experiences.map((item) => (
          <div
            key={item.id}
            style={{ paddingBottom: 10, marginBottom: 10, borderBottom: '1px solid #f0f0f0' }}
          >
            {editingId === item.id ? (
              <form onSubmit={(e) => handleEditSubmit(e, item.id)}>
                <div style={{ marginBottom: 6 }}>
                  <input
                    type="text"
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
                  />
                </div>
                <div style={{ marginBottom: 6 }}>
                  <input
                    type="text"
                    value={editCompany}
                    onChange={(e) => setEditCompany(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
                  />
                </div>
                <div style={{ marginBottom: 6 }}>
                  <input
                    type="text"
                    value={editPeriod}
                    onChange={(e) => setEditPeriod(e.target.value)}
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
                  <strong style={{ fontSize: 14 }}>{item.role}</strong>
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
                <div style={{ fontSize: 13, color: '#444' }}>{item.company}</div>
                <div style={{ fontSize: 12, color: '#777', marginTop: 2 }}>{item.period}</div>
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
