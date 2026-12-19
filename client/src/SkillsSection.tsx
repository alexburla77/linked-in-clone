import { useState, FormEvent } from 'react';
import type { Skill } from './types';

type SkillsSectionProps = {
  skills: Skill[];
  selectedSkill: string;
  onSelectSkill: (name: string) => void;
  onAdd: (name: string) => Promise<void>;
  onEdit: (id: number, name: string) => Promise<void>;
  onEndorse: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export function SkillsSection({
  skills,
  selectedSkill,
  onSelectSkill,
  onAdd,
  onEdit,
  onEndorse,
  onDelete,
}: SkillsSectionProps) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      await onAdd(trimmed);
      setName('');
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (skill: Skill) => {
    setEditingId(skill.id);
    setEditName(skill.name);
  };

  const handleSaveEdit = async (e: FormEvent, id: number) => {
    e.preventDefault();
    const trimmed = editName.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      await onEdit(id, trimmed);
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section style={{ border: '1px solid #e0e0e0', borderRadius: 8, padding: 16, marginTop: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <strong style={{ fontSize: 15 }}>Навыки</strong>
        {selectedSkill && (
          <button
            type="button"
            onClick={() => onSelectSkill('')}
            style={{ border: 'none', background: 'transparent', color: '#0a66c2', cursor: 'pointer', fontSize: 12 }}
          >
            Сбросить ({selectedSkill})
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
        {skills.map((skill) => {
          const isActive = selectedSkill.toLowerCase() === skill.name.toLowerCase();

          if (editingId === skill.id) {
            return (
              <form
                key={skill.id}
                onSubmit={(e) => handleSaveEdit(e, skill.id)}
                style={{ display: 'flex', gap: 4 }}
              >
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  style={{ flex: 1, minWidth: 0, padding: '4px 6px', borderRadius: 4, border: '1px solid #ccc', fontSize: 12 }}
                />
                <button
                  type="submit"
                  disabled={saving}
                  style={{ padding: '4px 8px', borderRadius: 4, border: 'none', background: '#0a66c2', color: '#fff', cursor: 'pointer', fontSize: 12 }}
                >
                  ОК
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  style={{ padding: '4px 6px', borderRadius: 4, border: '1px solid #ccc', background: '#fff', cursor: 'pointer', fontSize: 12 }}
                >
                  ×
                </button>
              </form>
            );
          }

          return (
            <div
              key={skill.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '4px 8px',
                borderRadius: 6,
                background: isActive ? '#0a66c2' : '#eef3f8',
                color: isActive ? '#fff' : '#1f2937',
                fontSize: 12,
              }}
            >
              <button
                type="button"
                onClick={() => onSelectSkill(isActive ? '' : skill.name)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'inherit',
                  cursor: 'pointer',
                  padding: 0,
                  fontSize: 12,
                  textAlign: 'left',
                  flex: 1,
                }}
              >
                {skill.name}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => onEndorse(skill.id)}
                  title="Подтвердить навык"
                  style={{
                    border: 'none',
                    background: isActive ? 'rgba(255,255,255,0.2)' : '#fff',
                    color: isActive ? '#fff' : '#0a66c2',
                    borderRadius: 4,
                    cursor: 'pointer',
                    padding: '1px 5px',
                    fontSize: 11,
                  }}
                >
                  +{skill.endorsementsCount}
                </button>
                <button
                  type="button"
                  onClick={() => startEditing(skill)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: isActive ? '#fff' : '#6b7280',
                    cursor: 'pointer',
                    padding: 0,
                    fontSize: 11,
                  }}
                >
                  Изм.
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(skill.id)}
                  aria-label={`Удалить ${skill.name}`}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: isActive ? '#fff' : '#6b7280',
                    cursor: 'pointer',
                    padding: 0,
                    fontSize: 13,
                    lineHeight: 1,
                  }}
                >
                  ×
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 6 }}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Новый навык..."
          style={{ flex: 1, minWidth: 0, padding: '6px 8px', borderRadius: 6, border: '1px solid #ccc', fontSize: 13 }}
        />
        <button
          type="submit"
          disabled={saving}
          style={{ padding: '6px 10px', borderRadius: 6, border: 'none', background: '#0a66c2', color: '#fff', cursor: 'pointer', fontSize: 13 }}
        >
          +
        </button>
      </form>
    </section>
  );
}
