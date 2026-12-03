import React from 'react';
import { type Post } from '../api';
import { renderMarkdown } from '../sanitize';
import { X, Edit3, Calendar, Tag, ShieldCheck } from 'lucide-react';

interface Props {
  post: Post;
  onClose: () => void;
  onEdit: () => void;
}

export const PostPreviewModal: React.FC<Props> = ({ post, onClose, onEdit }) => {
  const renderedHtml = renderMarkdown(post.body_md || '');
  const dateFormatted = post.published_at
    ? new Date(post.published_at).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date(post.created_at).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#fff7ed',
        zIndex: 1050,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        color: '#2a2437',
      }}
    >
      {/* Top Banner */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: '#2a2437',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '0.85rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          color: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#ff7a59', fontWeight: 800 }}>
            <ShieldCheck size={20} />
            <span>Vista previa de equipo</span>
          </div>
          <span
            style={{
              padding: '0.2rem 0.65rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              background:
                post.status === 'published'
                  ? '#dcf3ee'
                  : post.status === 'archived'
                  ? '#f1f0f4'
                  : '#fdebd8',
              color:
                post.status === 'published'
                  ? '#0f6b60'
                  : post.status === 'archived'
                  ? '#5e566e'
                  : '#b8400f',
            }}
          >
            {post.status === 'published' ? 'Publicado' : post.status === 'archived' ? 'Archivado' : 'Borrador'}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#c4bccc' }}>
            Solo visible para administradores
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={onEdit}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: '#ff7a59',
              color: '#2a2437',
              border: 'none',
              padding: '0.55rem 1.15rem',
              borderRadius: '0.65rem',
              fontSize: '0.875rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(255, 122, 89, 0.35)',
            }}
          >
            <Edit3 size={16} /> Editar entrada
          </button>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#c4bccc',
              cursor: 'pointer',
              padding: '0.5rem',
            }}
          >
            <X size={22} />
          </button>
        </div>
      </header>

      {/* Article Content */}
      <main style={{ flex: 1, padding: '3rem 1.5rem', maxWidth: '780px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {post.categories?.map((c) => (
            <span
              key={c.id}
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#0f6b60',
                background: '#dcf3ee',
                border: '1px solid #b7e8de',
                padding: '0.2rem 0.65rem',
                borderRadius: '9999px',
              }}
            >
              {c.name}
            </span>
          ))}
        </div>

        <h1
          style={{
            fontSize: '2.5rem',
            fontWeight: 800,
            letterSpacing: '-0.025em',
            color: '#2a2437',
            lineHeight: 1.2,
            margin: '0 0 1rem',
          }}
        >
          {post.title}
        </h1>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            color: '#5e566e',
            fontSize: '0.875rem',
            marginBottom: '2rem',
            paddingBottom: '1.25rem',
            borderBottom: '1px solid #f0dcc8',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Calendar size={15} color="#ff7a59" /> {dateFormatted}
          </span>
          {post.tags?.length > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Tag size={15} color="#0f6b60" />
              {post.tags.map((t) => `#${t.name}`).join(' ')}
            </span>
          )}
        </div>

        {/* Cover Image */}
        {(post.cover_url || post.cover) && (
          <div
            style={{
              marginBottom: '2.5rem',
              borderRadius: '1rem',
              overflow: 'hidden',
              border: '1px solid #f0dcc8',
              maxHeight: '440px',
              background: '#fdebd8',
            }}
          >
            <img
              src={post.cover_url || post.cover || ''}
              alt={post.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        {/* Rendered HTML */}
        <div
          className="markdown-preview-body"
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      </main>
    </div>
  );
};
