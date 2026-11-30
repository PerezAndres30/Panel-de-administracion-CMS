import React, { useState, useEffect } from 'react';
import { api, type Post, type PostStats } from '../api';
import { FileText, Globe, Clock, Plus, ArrowUpRight, Eye, X, BarChart2 } from 'lucide-react';

interface Props {
  onNewPost: () => void;
  onEditPost: (post: Post) => void;
  onViewPosts: () => void;
}

export const DashboardView: React.FC<Props> = ({ onNewPost, onEditPost, onViewPosts }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsMap, setStatsMap] = useState<Record<number, number>>({});
  const [totalViews, setTotalViews] = useState<number | null>(null);
  const [selectedStats, setSelectedStats] = useState<PostStats | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getPosts();
        setPosts(data || []);

        // Load metrics for published posts in parallel
        const published = (data || []).filter((p) => p.status === 'published');
        if (published.length > 0) {
          const results = await Promise.allSettled(
            published.map((p) => api.getPostStats(p.id))
          );
          const map: Record<number, number> = {};
          let sum = 0;
          let hasStats = false;
          results.forEach((res, idx) => {
            if (res.status === 'fulfilled' && res.value) {
              map[published[idx].id] = res.value.views || 0;
              sum += res.value.views || 0;
              hasStats = true;
            }
          });
          setStatsMap(map);
          if (hasStats) {
            setTotalViews(sum);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalCount = posts.length;
  const publishedCount = posts.filter((p) => p.status === 'published').length;
  const draftCount = posts.filter((p) => p.status === 'draft').length;
  const recentPosts = [...posts].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()).slice(0, 5);

  return (
    <div>
      {/* Top Header matching Figma Screen 02 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.35rem', color: '#fff' }}>
            Dashboard
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
            Resumen general del estado de tus artículos y analítica del sitio
          </p>
        </div>
        <button
          onClick={onNewPost}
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

      {/* KPI Cards matching Figma Screen 02 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div style={kpiCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>Total de entradas</span>
            <div style={{ ...iconContainerStyle, color: '#818cf8', background: 'rgba(99, 102, 241, 0.12)' }}>
              <FileText size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>{loading ? '...' : totalCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>Artículos creados en el CMS</div>
        </div>

        <div style={kpiCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>Publicadas</span>
            <div style={{ ...iconContainerStyle, color: '#34d399', background: 'rgba(16, 185, 129, 0.12)' }}>
              <Globe size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#34d399' }}>{loading ? '...' : publishedCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>Visibles en el blog estático</div>
        </div>

        <div style={kpiCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>Borradores</span>
            <div style={{ ...iconContainerStyle, color: '#fbbf24', background: 'rgba(245, 158, 11, 0.12)' }}>
              <Clock size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fbbf24' }}>{loading ? '...' : draftCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>En redacción o revisión</div>
        </div>

        <div style={kpiCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>Total de Visitas</span>
            <div style={{ ...iconContainerStyle, color: '#38bdf8', background: 'rgba(56, 189, 248, 0.12)' }}>
              <Eye size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#38bdf8' }}>
            {loading ? '...' : totalViews !== null ? totalViews.toLocaleString() : '0'}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
            {totalViews !== null ? 'Visitas registradas por métricas' : 'Esperando visitas al blog'}
          </div>
        </div>
      </div>

      {/* Main Grid: Entradas recientes table & Site status */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.75rem' }}>
        {/* Entradas recientes Table matching Figma Screen 02 */}
        <div
          style={{
            background: '#0d121f',
            border: '1px solid #1e293b',
            borderRadius: '1rem',
            padding: '1.5rem',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>
              Entradas recientes
            </h3>
            <button
              onClick={onViewPosts}
              style={{
                background: 'none',
                border: 'none',
                color: '#818cf8',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.2rem',
              }}
            >
              Ver todas <ArrowUpRight size={14} />
            </button>
          </div>

          {loading ? (
            <div style={{ color: '#64748b', padding: '1.5rem 0' }}>Cargando entradas...</div>
          ) : recentPosts.length === 0 ? (
            <div style={{ color: '#64748b', padding: '2rem 0', textAlign: 'center' }}>
              No hay entradas aún. ¡Crea la primera!
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1e293b', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>TÍTULO</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>ESTADO</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>VISITAS</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>ACTUALIZADA</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, textAlign: 'right' }}>ACCIÓN</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPosts.map((p) => (
                    <tr
                      key={p.id}
                      style={{ borderBottom: '1px solid rgba(30, 41, 59, 0.6)', fontSize: '0.875rem' }}
                    >
                      <td style={{ padding: '0.85rem 0.5rem', fontWeight: 600, color: '#fff' }}>
                        {p.title}
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem' }}>
                        <span
                          style={{
                            padding: '0.15rem 0.55rem',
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
                          }}
                        >
                          {p.status === 'published' ? 'Publicado' : p.status === 'archived' ? 'Archivado' : 'Borrador'}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem' }}>
                        <button
                          type="button"
                          onClick={() => {
                            api.getPostStats(p.id).then(setSelectedStats).catch((err) => {
                              alert('No se pudieron obtener métricas: ' + err.message);
                            });
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            background: 'rgba(56, 189, 248, 0.08)',
                            border: '1px solid rgba(56, 189, 248, 0.25)',
                            borderRadius: '0.4rem',
                            padding: '0.2rem 0.5rem',
                            color: statsMap[p.id] ? '#38bdf8' : '#94a3b8',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                          title="Clic para ver detalle de analítica"
                        >
                          <Eye size={13} color="#38bdf8" />
                          <span>{statsMap[p.id] !== undefined ? statsMap[p.id] : (p.status === 'published' ? '0' : '—')}</span>
                        </button>
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem', color: '#64748b', fontSize: '0.8rem' }}>
                        {new Date(p.updated_at).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem', textAlign: 'right' }}>
                        <button
                          onClick={() => onEditPost(p)}
                          style={{
                            background: '#1e293b',
                            color: '#cbd5e1',
                            border: '1px solid #334155',
                            borderRadius: '0.35rem',
                            padding: '0.3rem 0.65rem',
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                          }}
                        >
                          Editar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Links / Site Info Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div
            style={{
              background: '#0d121f',
              border: '1px solid #1e293b',
              borderRadius: '1rem',
              padding: '1.5rem',
            }}
          >
            <h4 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 700, color: '#fff' }}>
              Sitio en Producción
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5, margin: '0 0 1.25rem' }}>
              Tu blog corre en un pipeline estático. Al publicar una entrada, el Builder genera los archivos estáticos en GitHub Pages.
            </p>
            <a
              href={import.meta.env.VITE_BLOG_URL || 'http://localhost:4321'}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                background: '#1e293b',
                color: '#38bdf8',
                border: '1px solid #334155',
                padding: '0.6rem 1rem',
                borderRadius: '0.5rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Abrir Blog Público <ArrowUpRight size={15} />
            </a>
          </div>

          <div
            style={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              borderRadius: '1rem',
              padding: '1.5rem',
            }}
          >
            <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>
              Consejo de Redacción
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.5, margin: 0 }}>
              Usa la vista previa dividida del editor para ver cómo se verá tu Markdown con imágenes y código antes de publicar.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Modal */}
      {selectedStats && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '1rem',
          }}
        >
          <div
            style={{
              background: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: '1rem',
              width: '100%',
              maxWidth: '480px',
              padding: '1.75rem',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: 'rgba(56, 189, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#38bdf8' }}>
                  <BarChart2 size={18} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#fff', fontWeight: 700 }}>
                  Analítica de Lectura
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStats(null)}
                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '0.25rem' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #334155' }}>
                <div style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Visitas Totales</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#38bdf8' }}>{selectedStats.views}</div>
              </div>
              <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #334155' }}>
                <div style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Sesiones Únicas</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#a78bfa' }}>{selectedStats.unique_sessions}</div>
              </div>
            </div>

            <div style={{ background: '#111827', padding: '0.85rem 1rem', borderRadius: '0.5rem', border: '1px solid #1e293b', fontSize: '0.825rem', color: '#94a3b8', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <span>Última visita registrada:</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>
                  {selectedStats.last_view_at ? new Date(selectedStats.last_view_at).toLocaleString('es-MX') : 'Sin registros todavía'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>ID de la entrada:</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>#{selectedStats.post_id}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedStats(null)}
              style={{
                width: '100%',
                background: '#6366f1',
                color: '#fff',
                border: 'none',
                borderRadius: '0.5rem',
                padding: '0.65rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const kpiCardStyle: React.CSSProperties = {
  background: '#0d121f',
  border: '1px solid #1e293b',
  borderRadius: '0.85rem',
  padding: '1.25rem',
};

const iconContainerStyle: React.CSSProperties = {
  width: '34px',
  height: '34px',
  borderRadius: '0.5rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
