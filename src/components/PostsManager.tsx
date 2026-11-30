import React, { useState, useEffect } from 'react';
import { api, type Post, type PostStats } from '../api';
import { Plus, Edit, Trash2, Globe, EyeOff, BarChart2 } from 'lucide-react';

export const PostsManager: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsModal, setStatsModal] = useState<PostStats | null>(null);
  const [editingPost, setEditingPost] = useState<Partial<Post> | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const data = await api.getPosts();
      setPosts(Array.isArray(data) ? data : (data as any)?.results || []);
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
      setMsg({ type: 'success', text: 'Post publicado y compilación disparada al Builder.' });
      loadPosts();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleUnpublish = async (id: number) => {
    try {
      await api.unpublishPost(id);
      setMsg({ type: 'success', text: 'Post despublicado correctamente.' });
      loadPosts();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este artículo?')) return;
    try {
      await api.deletePost(id);
      setMsg({ type: 'success', text: 'Artículo eliminado.' });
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

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost?.title || !editingPost?.body_md) {
      alert('Título y contenido son obligatorios');
      return;
    }
    setSaving(true);
    try {
      if (editingPost.id) {
        await api.updatePost(editingPost.id, editingPost);
        setMsg({ type: 'success', text: 'Artículo actualizado.' });
      } else {
        await api.createPost(editingPost);
        setMsg({ type: 'success', text: 'Artículo creado en borrador.' });
      }
      setEditingPost(null);
      loadPosts();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, color: '#fff' }}>Artículos del Blog</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: '0.25rem 0 0' }}>
            Gestiona, edita y publica entradas en tu sitio estático
          </p>
        </div>
        <button
          onClick={() => setEditingPost({ title: '', excerpt: '', body_md: '', cover: '' })}
          style={{
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: '#fff',
            border: 'none',
            borderRadius: '0.5rem',
            padding: '0.6rem 1.1rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
          }}
        >
          <Plus size={18} /> Nuevo Artículo
        </button>
      </div>

      {msg && (
        <div style={{
          padding: '0.75rem 1rem',
          borderRadius: '0.5rem',
          marginBottom: '1rem',
          fontSize: '0.9rem',
          background: msg.type === 'success' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          color: msg.type === 'success' ? '#86efac' : '#fca5a5',
          border: `1px solid ${msg.type === 'success' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
        }}>
          {msg.text}
        </div>
      )}

      {loading ? (
        <div style={{ color: '#94a3b8', padding: '2rem 0' }}>Cargando artículos...</div>
      ) : posts.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '3rem',
          background: 'rgba(15, 23, 42, 0.6)',
          borderRadius: '1rem',
          border: '1px dashed #334155'
        }}>
          <p style={{ color: '#94a3b8', margin: 0 }}>No hay artículos creados todavía.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {posts.map((p) => (
            <div
              key={p.id}
              style={{
                background: 'rgba(15, 23, 42, 0.7)',
                border: '1px solid #1e293b',
                borderRadius: '0.75rem',
                padding: '1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0, color: '#fff' }}>
                    {p.title}
                  </h3>
                  <span style={{
                    padding: '0.2rem 0.5rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    background: p.status === 'published' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                    color: p.status === 'published' ? '#4ade80' : '#facc15',
                    border: `1px solid ${p.status === 'published' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(234, 179, 8, 0.3)'}`
                  }}>
                    {p.status}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Slug: <span style={{ color: '#94a3b8', fontFamily: 'monospace' }}>/{p.slug}</span>
                  {p.excerpt && ` · ${p.excerpt.slice(0, 70)}...`}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button
                  onClick={() => handleShowStats(p.id)}
                  title="Ver analítica"
                  style={{
                    background: '#1e293b',
                    color: '#94a3b8',
                    border: '1px solid #334155',
                    borderRadius: '0.4rem',
                    padding: '0.45rem 0.75rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.85rem'
                  }}
                >
                  <BarChart2 size={16} /> Visitas
                </button>

                {p.status === 'published' ? (
                  <button
                    onClick={() => handleUnpublish(p.id)}
                    title="Despublicar"
                    style={{
                      background: 'rgba(239, 68, 68, 0.1)',
                      color: '#f87171',
                      border: '1px solid rgba(239, 68, 68, 0.25)',
                      borderRadius: '0.4rem',
                      padding: '0.45rem 0.75rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontSize: '0.85rem'
                    }}
                  >
                    <EyeOff size={16} /> Despublicar
                  </button>
                ) : (
                  <button
                    onClick={() => handlePublish(p.id)}
                    title="Publicar en el sitio"
                    style={{
                      background: 'rgba(34, 197, 94, 0.15)',
                      color: '#4ade80',
                      border: '1px solid rgba(34, 197, 94, 0.3)',
                      borderRadius: '0.4rem',
                      padding: '0.45rem 0.75rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontSize: '0.85rem'
                    }}
                  >
                    <Globe size={16} /> Publicar
                  </button>
                )}

                <button
                  onClick={() => setEditingPost(p)}
                  title="Editar artículo"
                  style={{
                    background: '#1e293b',
                    color: '#cbd5e1',
                    border: '1px solid #334155',
                    borderRadius: '0.4rem',
                    padding: '0.45rem 0.65rem',
                    cursor: 'pointer'
                  }}
                >
                  <Edit size={16} />
                </button>

                <button
                  onClick={() => handleDelete(p.id)}
                  title="Eliminar"
                  style={{
                    background: '#1e293b',
                    color: '#f87171',
                    border: '1px solid #334155',
                    borderRadius: '0.4rem',
                    padding: '0.45rem 0.65rem',
                    cursor: 'pointer'
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      {editingPost && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
          zIndex: 100
        }}>
          <div style={{
            background: '#0d1322',
            border: '1px solid #334155',
            borderRadius: '1rem',
            width: '100%',
            maxWidth: '750px',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
          }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>
                {editingPost.id ? 'Editar Artículo' : 'Nuevo Artículo'}
              </h3>
              <button
                onClick={() => setEditingPost(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '1.2rem' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePost} style={{ padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.35rem' }}>
                  Título del post
                </label>
                <input
                  type="text"
                  required
                  value={editingPost.title || ''}
                  onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '0.5rem',
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.35rem' }}>
                  Extracto / Resumen corto
                </label>
                <input
                  type="text"
                  value={editingPost.excerpt || ''}
                  onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '0.5rem',
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.35rem' }}>
                  Contenido Markdown
                </label>
                <textarea
                  required
                  rows={10}
                  value={editingPost.body_md || ''}
                  onChange={(e) => setEditingPost({ ...editingPost, body_md: e.target.value })}
                  placeholder="# Mi artículo..."
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '0.5rem',
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontFamily: 'monospace',
                    fontSize: '0.9rem',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  style={{
                    padding: '0.6rem 1.25rem',
                    borderRadius: '0.5rem',
                    background: '#1e293b',
                    color: '#cbd5e1',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: '0.6rem 1.5rem',
                    borderRadius: '0.5rem',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    color: '#fff',
                    fontWeight: 600,
                    border: 'none',
                    cursor: saving ? 'not-allowed' : 'pointer'
                  }}
                >
                  {saving ? 'Guardando...' : 'Guardar Artículo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stats Modal */}
      {statsModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
          zIndex: 100
        }}>
          <div style={{
            background: '#0d1322',
            border: '1px solid #334155',
            borderRadius: '1rem',
            width: '100%',
            maxWidth: '460px',
            padding: '1.75rem',
            boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
          }}>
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
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#60a5fa' }}>{statsModal.views}</div>
              </div>
              <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: '0.75rem', textAlign: 'center' }}>
                <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.25rem' }}>Sesiones Únicas</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#a78bfa' }}>{statsModal.unique_sessions}</div>
              </div>
            </div>

            <div style={{ fontSize: '0.85rem', color: '#64748b', textAlign: 'center' }}>
              Última vista registrada: {statsModal.last_view_at ? new Date(statsModal.last_view_at).toLocaleString() : 'Sin registros aún'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
