import React, { useState, useEffect } from 'react';
import { api, type Post, type PostStats } from '../api';
import { PostEditor } from './PostEditor';
import { PostPreviewModal } from './PostPreviewModal';
import {
  Plus,
  Edit3,
  Trash2,
  Globe,
  EyeOff,
  Eye,
  BarChart2,
  Search,
  Archive,
  RotateCcw,
  AlertCircle,
  Check
} from 'lucide-react';

export const PostsManager: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'published' | 'draft' | 'archived'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [editingPost, setEditingPost] = useState<Partial<Post> | null>(null);
  const [previewPost, setPreviewPost] = useState<Post | null>(null);
  const [statsModal, setStatsModal] = useState<PostStats | null>(null);

  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const data = await api.getPosts();
      setPosts(data || []);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handlePublish = async (id: number) => {
    try {
      await api.publishPost(id);
      setMsg({ type: 'success', text: 'Entrada publicada. El Builder compilará el sitio en producción.' });
      loadPosts();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleUnpublish = async (id: number) => {
    try {
      await api.unpublishPost(id);
      setMsg({ type: 'success', text: 'Entrada despublicada (pasa a borrador).' });
      loadPosts();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleArchive = async (id: number) => {
    try {
      await api.archivePost(id);
      setMsg({ type: 'success', text: 'Entrada archivada.' });
      loadPosts();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await api.restorePost(id);
      setMsg({ type: 'success', text: 'Entrada restaurada a borrador.' });
      loadPosts();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta entrada permanentemente?')) return;
    try {
      await api.deletePost(id);
      setMsg({ type: 'success', text: 'Entrada eliminada.' });
      loadPosts();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleShowStats = async (id: number) => {
    try {
      const stats = await api.getPostStats(id);
      setStatsModal(stats);
    } catch (err: any) {
      setMsg({ type: 'error', text: 'No se pudieron cargar las estadísticas: ' + err.message });
    }
  };

  // Filter posts by tab and search
  const filteredPosts = posts.filter((p) => {
    const matchesTab = activeTab === 'all' || p.status === activeTab;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.excerpt.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const counts = {
    all: posts.length,
    published: posts.filter((p) => p.status === 'published').length,
    draft: posts.filter((p) => p.status === 'draft').length,
    archived: posts.filter((p) => p.status === 'archived').length,
  };

  return (
    <div>
      {/* Top Header matching Figma Screen 03 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.35rem', color: '#fff' }}>
            Entradas
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
            Gestiona, redacta, previsualiza y publica artículos en el blog
          </p>
        </div>
        <button
          onClick={() => setEditingPost({ title: '', slug: '', excerpt: '', body_md: '', cover_url: '' })}
          style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '0.5rem',
            padding: '0.65rem 1.25rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)',
          }}
        >
          <Plus size={18} /> Nueva entrada
        </button>
      </div>

      {/* Message alert */}
      {msg && (
        <div
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '0.5rem',
            marginBottom: '1.5rem',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: msg.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            color: msg.type === 'success' ? '#6ee7b7' : '#fca5a5',
            border: `1px solid ${msg.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          }}
        >
          {msg.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Filter Tabs & Search Bar matching Figma Screen 03 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.4rem', background: '#0d121f', padding: '0.25rem', borderRadius: '0.6rem', border: '1px solid #1e293b' }}>
          <button
            onClick={() => setActiveTab('all')}
            style={tabButtonStyle(activeTab === 'all')}
          >
            Todas ({counts.all})
          </button>
          <button
            onClick={() => setActiveTab('published')}
            style={tabButtonStyle(activeTab === 'published')}
          >
            Publicadas ({counts.published})
          </button>
          <button
            onClick={() => setActiveTab('draft')}
            style={tabButtonStyle(activeTab === 'draft')}
          >
            Borradores ({counts.draft})
          </button>
          <button
            onClick={() => setActiveTab('archived')}
            style={tabButtonStyle(activeTab === 'archived')}
          >
            Archivadas ({counts.archived})
          </button>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Buscar por título o slug..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.55rem 0.75rem 0.55rem 2.25rem',
              borderRadius: '0.5rem',
              background: '#0d121f',
              border: '1px solid #1e293b',
              color: '#fff',
              fontSize: '0.85rem',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Data Table matching Figma Screen 03 */}
      <div
        style={{
          background: '#0d121f',
          border: '1px solid #1e293b',
          borderRadius: '1rem',
          overflow: 'hidden',
        }}
      >
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Cargando entradas...</div>
        ) : filteredPosts.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
            No se encontraron entradas en esta sección.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr
                  style={{
                    background: '#111827',
                    borderBottom: '1px solid #1e293b',
                    fontSize: '0.75rem',
                    color: '#64748b',
                    textTransform: 'uppercase',
                  }}
                >
                  <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600 }}>TÍTULO</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>CATEGORÍA</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>ESTADO</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>ACTUALIZADA</th>
                  <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600, textAlign: 'right' }}>ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {filteredPosts.map((p) => (
                  <tr
                    key={p.id}
                    style={{
                      borderBottom: '1px solid rgba(30, 41, 59, 0.7)',
                      transition: 'background 0.15s ease',
                    }}
                  >
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem', marginBottom: '0.2rem' }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>
                        /{p.slug}
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        {p.categories?.length > 0 ? (
                          p.categories.map((c) => (
                            <span
                              key={c.id}
                              style={{
                                fontSize: '0.75rem',
                                color: '#818cf8',
                                background: 'rgba(99, 102, 241, 0.1)',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '9999px',
                              }}
                            >
                              {c.name}
                            </span>
                          ))
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#475569' }}>—</span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span
                        style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: '9999px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          background:
                            p.status === 'published'
                              ? 'rgba(16, 185, 129, 0.15)'
                              : p.status === 'archived'
                              ? 'rgba(100, 116, 139, 0.2)'
                              : 'rgba(245, 158, 11, 0.15)',
                          color:
                            p.status === 'published'
                              ? '#34d399'
                              : p.status === 'archived'
                              ? '#94a3b8'
                              : '#fbbf24',
                          border: `1px solid ${
                            p.status === 'published'
                              ? 'rgba(16, 185, 129, 0.3)'
                              : p.status === 'archived'
                              ? 'rgba(100, 116, 139, 0.3)'
                              : 'rgba(245, 158, 11, 0.3)'
                          }`,
                        }}
                      >
                        {p.status === 'published' ? 'Publicado' : p.status === 'archived' ? 'Archivado' : 'Borrador'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.85rem' }}>
                      {new Date(p.updated_at).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem', alignItems: 'center' }}>
                        {/* Vista Previa */}
                        <button
                          onClick={() => setPreviewPost(p)}
                          title="Previsualizar entrada"
                          style={actionBtnStyle}
                        >
                          <Eye size={15} />
                        </button>

                        {/* Editar */}
                        <button
                          onClick={() => setEditingPost(p)}
                          title="Editar"
                          style={actionBtnStyle}
                        >
                          <Edit3 size={15} />
                        </button>

                        {/* Estadísticas */}
                        <button
                          onClick={() => handleShowStats(p.id)}
                          title="Estadísticas de visitas"
                          style={actionBtnStyle}
                        >
                          <BarChart2 size={15} />
                        </button>

                        {/* Publicar / Despublicar */}
                        {p.status === 'published' ? (
                          <button
                            onClick={() => handleUnpublish(p.id)}
                            title="Despublicar"
                            style={{ ...actionBtnStyle, color: '#f87171' }}
                          >
                            <EyeOff size={15} />
                          </button>
                        ) : (
                          <button
                            onClick={() => handlePublish(p.id)}
                            title="Publicar en el sitio"
                            style={{ ...actionBtnStyle, color: '#34d399' }}
                          >
                            <Globe size={15} />
                          </button>
                        )}

                        {/* Archivar / Restaurar */}
                        {p.status === 'archived' ? (
                          <button
                            onClick={() => handleRestore(p.id)}
                            title="Restaurar a borrador"
                            style={actionBtnStyle}
                          >
                            <RotateCcw size={15} />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleArchive(p.id)}
                            title="Archivar"
                            style={actionBtnStyle}
                          >
                            <Archive size={15} />
                          </button>
                        )}

                        {/* Eliminar */}
                        <button
                          onClick={() => handleDelete(p.id)}
                          title="Eliminar"
                          style={{ ...actionBtnStyle, color: '#f87171' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Full Markdown Editor Modal with Split Preview */}
      {editingPost && (
        <PostEditor
          initialPost={editingPost}
          onClose={() => setEditingPost(null)}
          onSaveSuccess={() => {
            loadPosts();
          }}
        />
      )}

      {/* Post Preview Modal (Figma 05) */}
      {previewPost && (
        <PostPreviewModal
          post={previewPost}
          onClose={() => setPreviewPost(null)}
          onEdit={() => {
            const p = previewPost;
            setPreviewPost(null);
            setEditingPost(p);
          }}
        />
      )}

      {/* Post Stats Modal (Figma 06) */}
      {statsModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1060,
            padding: '1.5rem',
          }}
        >
          <div
            style={{
              background: '#0d1322',
              border: '1px solid #334155',
              borderRadius: '1rem',
              width: '100%',
              maxWidth: '480px',
              padding: '1.75rem',
              boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, color: '#fff', fontSize: '1.25rem', fontWeight: 700 }}>
                Estadísticas del Post #{statsModal.post_id}
              </h3>
              <button
                onClick={() => setStatsModal(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '1.2rem' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.25rem' }}>Visitas Totales</div>
                <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#38bdf8' }}>{statsModal.views}</div>
              </div>
              <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.25rem' }}>Sesiones Únicas</div>
                <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#a78bfa' }}>{statsModal.unique_sessions}</div>
              </div>
            </div>

            <div style={{ fontSize: '0.85rem', color: '#64748b', textAlign: 'center' }}>
              Última visita registrada:{' '}
              {statsModal.last_view_at ? new Date(statsModal.last_view_at).toLocaleString() : 'Sin registros todavía'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const tabButtonStyle = (isActive: boolean): React.CSSProperties => ({
  background: isActive ? '#1e293b' : 'transparent',
  color: isActive ? '#fff' : '#94a3b8',
  border: 'none',
  padding: '0.45rem 0.85rem',
  borderRadius: '0.45rem',
  fontSize: '0.85rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.15s ease',
});

const actionBtnStyle: React.CSSProperties = {
  background: '#1e293b',
  color: '#94a3b8',
  border: '1px solid #334155',
  borderRadius: '0.4rem',
  padding: '0.4rem 0.55rem',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};
