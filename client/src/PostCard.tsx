import { useState, FormEvent } from 'react';
import type { Post, Comment } from './types';


type PostCardProps = {
  post: Post;
  currentUserName: string;
  onLike: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onEdit: (id: number, newContent: string) => Promise<void>;
  onCommentsChange?: (postId: number, delta: number) => void;
};

const API_BASE = 'http://localhost:4000/api/posts';


export function PostCard({
  post,
  currentUserName,
  onLike,
  onDelete,
  onEdit,
  onCommentsChange,
}: PostCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(post.content);
  const [saving, setSaving] = useState(false);

  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);

  const authorInitials = post.author
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSave = async () => {
    const trimmed = draft.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      await onEdit(post.id, trimmed);
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft(post.content);
    setIsEditing(false);
  };

  const loadComments = async () => {
    setLoadingComments(true);
    try {
      const res = await fetch(`${API_BASE}/${post.id}/comments`);
      if (res.ok) {
        const data: Comment[] = await res.json();
        setComments(data);
      }
    } finally {
      setLoadingComments(false);
    }
  };

  const handleToggleComments = async () => {
    const nextState = !showComments;
    setShowComments(nextState);
    if (nextState) {
      await loadComments();
    }
  };

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;

    const res = await fetch(`${API_BASE}/${post.id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author: currentUserName,
        content: trimmed,
      }),
    });

    if (res.ok) {
      const created: Comment = await res.json();
      setComments((prev) => [...prev, created]);
      setCommentText('');
      onCommentsChange?.(post.id, 1);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    const res = await fetch(`http://localhost:4000/api/comments/${commentId}`, {
      method: 'DELETE',
    });

    if (res.ok) {
      setComments((prev) => prev.filter((item) => item.id !== commentId));
      onCommentsChange?.(post.id, -1);
    }
  };

  return (
    <article className="card" style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: '#eef3f8',
              color: '#0a66c2',
              fontWeight: 700,
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {authorInitials || 'U'}
          </div>
          <div>
            <strong style={{ fontSize: 14.5 }}>{post.author}</strong>
            <div style={{ fontSize: 12.5, color: '#666' }}>
              {post.headline} · {post.createdAt}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          <button
            type="button"
            className="btn-link"
            onClick={() => {
              setDraft(post.content);
              setIsEditing((prev) => !prev);
            }}
          >
            {isEditing ? 'Закрыть' : 'Изменить'}
          </button>

          <button
            type="button"
            className="btn-danger-link"
            onClick={() => onDelete(post.id)}
          >
            Удалить
          </button>
        </div>
      </div>

      {isEditing ? (
        <div style={{ marginBottom: 12 }}>
          <textarea
            className="textarea-field"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button type="button" disabled={saving} onClick={handleSave} className="btn-primary">
              {saving ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button type="button" onClick={handleCancel} className="btn-secondary">
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <p style={{ margin: '0 0 14px', lineHeight: 1.55, fontSize: 14.5, whiteSpace: 'pre-wrap' }}>
          {post.content}
        </p>
      )}

      <div
        style={{
          display: 'flex',
          gap: 8,
          paddingTop: 10,
          borderTop: '1px solid #f0efec',
        }}
      >
        <button type="button" onClick={() => onLike(post.id)} className="btn-secondary">
          👍 Нравится ({post.likesCount})
        </button>

        <button type="button" onClick={handleToggleComments} className="btn-secondary">
          💬 {showComments ? `Скрыть (${post.commentsCount})` : `Комментарии (${post.commentsCount})`}
        </button>
      </div>

      {showComments && (
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #eee' }}>
          {loadingComments ? (
            <p style={{ fontSize: 13, color: '#666' }}>Загрузка комментариев...</p>
          ) : comments.length === 0 ? (
            <p style={{ fontSize: 13, color: '#666' }}>Комментариев пока нет. Будьте первым!</p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'start',
                  gap: 8,
                  background: '#f4f2ee',
                  padding: '8px 12px',
                  borderRadius: 8,
                  marginBottom: 8,
                }}
              >
                <div>
                  <strong style={{ fontSize: 13 }}>{comment.author}</strong>
                  <p style={{ margin: '3px 0 0', fontSize: 13.5, lineHeight: 1.4 }}>{comment.content}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteComment(comment.id)}
                  className="btn-danger-link"
                >
                  Удалить
                </button>
              </div>
            ))
          )}

          <form onSubmit={handleAddComment} style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <input
              type="text"
              className="input-field"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Написать комментарий..."
            />
            <button type="submit" className="btn-primary">
              Отправить
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
