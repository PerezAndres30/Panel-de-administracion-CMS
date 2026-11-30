import React from 'react';
import { type Post } from '../api';
import { marked } from 'marked';
import { X, Edit3, Calendar, Tag, ShieldCheck } from 'lucide-react';

interface Props {
  post: Post;
  onClose: () => void;
  onEdit: () => void;
}

export const PostPreviewModal: React.FC<Props> = ({ post, onClose, onEdit }) => {
  const renderedHtml = marked.parse(post.body_md || '') as string;
  const dateFormatted = post.published_at
    ? new Date(post.published_at).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date(post.created_at).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#090d16',
        zIndex: 1050,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Banner matching Figma Screen 05 */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: '#0f172a',
          borderBottom: '1px solid #1e293b',
          padding: '0.85rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#38bdf8', fontWeight: 700 }}>
            <ShieldCheck size={20} />
            <span>Vista previa de equipo</span>
          </div>
          <span
            style={{
              padding: '0.2rem 0.6rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              background:
                post.status === 'published'
                  ? 'rgba(16, 185, 129, 0.15)'
                  : post.status === 'archived'
                  ? 'rgba(100, 116, 139, 0.2)'
                  : 'rgba(245, 158, 11, 0.15)',
              color:
                post.status === 'published'
                  ? '#34d399'
                  : post.status === 'archived'
                  ? '#94a3b8'
                  : '#fbbf24',
              border: `1px solid ${
                post.status === 'published'
                  ? 'rgba(16, 185, 129, 0.3)'
                  : post.status === 'archived'
                  ? 'rgba(100, 116, 139, 0.3)'
                  : 'rgba(245, 158, 11, 0.3)'
              }`,
            }}
          >
            {post.status === 'published' ? 'Publicado' : post.status === 'archived' ? 'Archivado' : 'Borrador'}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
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
              background: '#1e293b',
              color: '#f8fafc',
              border: '1px solid #334155',
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Edit3 size={16} /> Editar entrada
          </button>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '0.5rem',
            }}
          >
            <X size={22} />
          </button>
        </div>
      </header>

      {/* Article Content matching Figma Screen 05 / 12 (editorial centered 760px column) */}
      <main style={{ flex: 1, padding: '3rem 1.5rem', maxWidth: '780px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {post.categories?.map((c) => (
            <span
              key={c.id}
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#818cf8',
                background: 'rgba(99, 102, 241, 0.12)',
                padding: '0.2rem 0.65rem',
                borderRadius: '9999px',
                border: '1px solid rgba(99, 102, 241, 0.25)',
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
            color: '#fff',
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
            color: '#64748b',
            fontSize: '0.875rem',
            marginBottom: '2rem',
            paddingBottom: '1.25rem',
            borderBottom: '1px solid #1e293b',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Calendar size={15} /> {dateFormatted}
          </span>
          {post.tags?.length > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Tag size={15} />
              {post.tags.map((t) => `#${t.name}`).join(' ')}
            </span>
          )}
        </div>

        {/* Cover Image */}
        {(post.cover_url || post.cover) && (
          <div
            style={{
              width: '100%',
              borderRadius: '0.75rem',
              overflow: 'hidden',
              marginBottom: '2.5rem',
              border: '1px solid #1e293b',
              background: '#0d121f',
            }}
          >
            <img
              src={post.cover_url || post.cover || ''}
              alt={post.title}
              style={{ width: '100%', height: 'auto', maxHeight: '420px', objectFit: 'cover', display: 'block' }}
            />
          </div>
        )}

        {/* Excerpt callout */}
        {post.excerpt && (
          <div
            style={{
              fontSize: '1.15rem',
              lineHeight: 1.6,
              color: '#94a3b8',
              fontStyle: 'italic',
              marginBottom: '2rem',
              paddingLeft: '1.25rem',
              borderLeft: '3px solid #6366f1',
            }}
          >
            {post.excerpt}
          </div>
        )}

        {/* Markdown Rendered Body */}
        <div
          className="markdown-preview-body"
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      </main>
    </div>
  );
};
