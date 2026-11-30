import React, { useState, useEffect, useMemo } from 'react';
import { api, type Post, type PostStats } from '../api';
import { PostStatsModal } from './PostStatsModal';
import {
  FileText,
  Globe,
  Plus,
  ArrowUpRight,
  Eye,
  BarChart2,
  TrendingUp,
  Users,
  Award,
  Calendar,
} from 'lucide-react';

interface Props {
  onNewPost: () => void;
  onEditPost: (post: Post) => void;
  onViewPosts: () => void;
}

export const DashboardView: React.FC<Props> = ({ onNewPost, onEditPost, onViewPosts }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [fullStatsMap, setFullStatsMap] = useState<Record<number, PostStats>>({});
  const [selectedPostStats, setSelectedPostStats] = useState<{ stats: PostStats; title?: string } | null>(null);
  const [chartHoverDay, setChartHoverDay] = useState<{ date: string; views: number } | null>(null);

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
          const map: Record<number, PostStats> = {};
          results.forEach((res, idx) => {
            if (res.status === 'fulfilled' && res.value) {
              map[published[idx].id] = res.value;
            }
          });
          setFullStatsMap(map);
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalCount = posts.length;
  const publishedCount = posts.filter((p) => p.status === 'published').length;
  const draftCount = posts.filter((p) => p.status === 'draft').length;
  const recentPosts = useMemo(
    () => [...posts].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()).slice(0, 5),
    [posts]
  );

  // Aggregated metrics from published posts
  const { totalViews, totalUnique, aggregatedDaily, topPosts, peakDay } = useMemo(() => {
    let sumViews = 0;
    let sumUnique = 0;
    const dailyMap: Record<string, number> = {};

    Object.values(fullStatsMap).forEach((st) => {
      sumViews += st.views || 0;
      sumUnique += st.unique_sessions || 0;
      (st.daily || []).forEach((d) => {
        dailyMap[d.date] = (dailyMap[d.date] || 0) + d.views;
      });
    });

    const dailyList = Object.entries(dailyMap)
      .map(([date, views]) => ({ date, views }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Find peak day across entire blog
    const peak = dailyList.reduce<{ date: string; views: number } | null>((acc, d) => {
      if (!acc || d.views > acc.views) return d;
      return acc;
    }, null);

    // Top posts by views
    const published = posts.filter((p) => p.status === 'published');
    const ranked = published
      .map((p) => ({
        post: p,
        stats: fullStatsMap[p.id] || { post_id: p.id, views: 0, unique_sessions: 0, last_view_at: null },
      }))
      .sort((a, b) => (b.stats.views || 0) - (a.stats.views || 0))
      .slice(0, 5);

    return {
      totalViews: sumViews,
      totalUnique: sumUnique,
      aggregatedDaily: dailyList,
      topPosts: ranked,
      peakDay: peak,
    };
  }, [posts, fullStatsMap]);

  const maxChartViews = useMemo(() => {
    return Math.max(...aggregatedDaily.map((d) => d.views), 10);
  }, [aggregatedDaily]);

  const formatDateLabel = (dateStr: string) => {
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  return (
    <div>
      {/* Top Header */}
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

      {/* Primary KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div style={kpiCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>Total de entradas</span>
            <div style={{ ...iconContainerStyle, color: '#818cf8', background: 'rgba(99, 102, 241, 0.12)' }}>
              <FileText size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>{loading ? '...' : totalCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
            {publishedCount} publicadas · {draftCount} borradores
          </div>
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
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>Visitas Totales</span>
            <div style={{ ...iconContainerStyle, color: '#38bdf8', background: 'rgba(56, 189, 248, 0.12)' }}>
              <Eye size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#38bdf8' }}>
            {loading ? '...' : totalViews.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
            {totalViews > 0 ? 'Lecturas registradas en vivo' : 'Esperando visitas al blog'}
          </div>
        </div>

        <div style={kpiCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>Visitantes Únicos</span>
            <div style={{ ...iconContainerStyle, color: '#a78bfa', background: 'rgba(167, 139, 250, 0.12)' }}>
              <Users size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#a78bfa' }}>
            {loading ? '...' : totalUnique.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
            Sesiones únicas de lectores
          </div>
        </div>
      </div>

      {/* Analytics & Charts Section */}
      <div
        style={{
          background: '#0d121f',
          border: '1px solid #1e293b',
          borderRadius: '1rem',
          padding: '1.75rem',
          marginBottom: '2rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '0.4rem', background: 'rgba(56, 189, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#38bdf8' }}>
                <BarChart2 size={16} />
              </div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#fff' }}>
                Analítica del Blog en Tiempo Real
              </h3>
            </div>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
              Tendencia de tráfico acumulado y artículos de mayor rendimiento
            </p>
          </div>

          {/* Quick stats pills */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ background: '#1e293b', padding: '0.4rem 0.85rem', borderRadius: '0.5rem', border: '1px solid #334155', fontSize: '0.8rem', color: '#cbd5e1' }}>
              Promedio/Post: <strong style={{ color: '#38bdf8' }}>{publishedCount > 0 ? (totalViews / publishedCount).toFixed(1) : 0}</strong> visitas
            </div>
            {peakDay && (
              <div style={{ background: '#1e293b', padding: '0.4rem 0.85rem', borderRadius: '0.5rem', border: '1px solid #334155', fontSize: '0.8rem', color: '#cbd5e1' }}>
                Día Pico: <strong style={{ color: '#fbbf24' }}>{formatDateLabel(peakDay.date)}</strong> ({peakDay.views})
              </div>
            )}
          </div>
        </div>

        {/* Two-column layout: Visual Chart + Top Posts Ranking */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.75rem' }}>
          {/* Column 1: SVG Trend Chart */}
          <div
            style={{
              background: '#090d16',
              border: '1px solid #1e293b',
              borderRadius: '0.85rem',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <TrendingUp size={16} color="#38bdf8" /> Tendencia de Visitas Diarias
              </span>
              {chartHoverDay && (
                <span style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 600, background: 'rgba(56, 189, 248, 0.12)', padding: '0.2rem 0.5rem', borderRadius: '0.35rem' }}>
                  {formatDateLabel(chartHoverDay.date)}: {chartHoverDay.views} visitas
                </span>
              )}
            </div>

            {aggregatedDaily.length === 0 ? (
              <div
                style={{
                  height: '180px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#64748b',
                  fontSize: '0.85rem',
                  border: '1px dashed #1e293b',
                  borderRadius: '0.6rem',
                  padding: '1rem',
                  textAlign: 'center',
                }}
              >
                <Calendar size={28} style={{ opacity: 0.35, marginBottom: '0.5rem' }} />
                <span>No hay registros diarios suficientes aún.</span>
                <span style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.25rem' }}>
                  Cuando los lectores visiten las entradas en tu blog, se graficarán aquí día a día.
                </span>
              </div>
            ) : (
              <div style={{ width: '100%', height: '180px', position: 'relative' }}>
                <svg
                  width="100%"
                  height="100%"
                  viewBox={`0 0 ${Math.max(aggregatedDaily.length * 45, 300)} 150`}
                  preserveAspectRatio="none"
                  style={{ overflow: 'visible' }}
                >
                  <defs>
                    <linearGradient id="mainChartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                    <linearGradient id="mainChartHover" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#67e8f9" />
                      <stop offset="100%" stopColor="#818cf8" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  {[0, 0.33, 0.66, 1].map((pct, idx) => {
                    const y = 125 - pct * 105;
                    return (
                      <line
                        key={idx}
                        x1="0"
                        y1={y}
                        x2="100%"
                        y2={y}
                        stroke="#1e293b"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {/* Bars */}
                  {aggregatedDaily.map((d, idx) => {
                    const totalWidth = Math.max(aggregatedDaily.length * 45, 300);
                    const slotWidth = totalWidth / aggregatedDaily.length;
                    const barWidth = Math.min(Math.max(slotWidth * 0.55, 14), 32);
                    const barHeight = Math.max((d.views / maxChartViews) * 105, 5);
                    const x = idx * slotWidth + (slotWidth - barWidth) / 2;
                    const y = 125 - barHeight;
                    const isHovered = chartHoverDay?.date === d.date;

                    return (
                      <g
                        key={d.date}
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setChartHoverDay(d)}
                        onMouseLeave={() => setChartHoverDay(null)}
                      >
                        <rect
                          x={x}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          rx="4"
                          fill={isHovered ? 'url(#mainChartHover)' : 'url(#mainChartGrad)'}
                          opacity={isHovered ? 1 : 0.85}
                        />
                        <text
                          x={x + barWidth / 2}
                          y={y - 4}
                          textAnchor="middle"
                          fill={isHovered ? '#38bdf8' : '#94a3b8'}
                          fontSize="9"
                          fontWeight="700"
                        >
                          {d.views}
                        </text>
                        <text
                          x={x + barWidth / 2}
                          y={142}
                          textAnchor="middle"
                          fill={isHovered ? '#fff' : '#64748b'}
                          fontSize="9"
                          fontWeight={isHovered ? '700' : '500'}
                        >
                          {formatDateLabel(d.date)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginTop: '0.75rem' }}>
              <span>Días con actividad: <strong>{aggregatedDaily.length}</strong></span>
              <span>Total acumulado: <strong style={{ color: '#38bdf8' }}>{totalViews}</strong></span>
            </div>
          </div>

          {/* Column 2: Top Posts Performance Ranking */}
          <div
            style={{
              background: '#090d16',
              border: '1px solid #1e293b',
              borderRadius: '0.85rem',
              padding: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Award size={16} color="#fbbf24" /> Entradas Más Leídas (Top 5)
              </span>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Por visitas totales</span>
            </div>

            {topPosts.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 1rem' }}>
                No hay artículos publicados aún para mostrar en el ranking.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {topPosts.map(({ post, stats }, idx) => {
                  const sharePct = totalViews > 0 ? Math.round(((stats.views || 0) / totalViews) * 100) : 0;
                  return (
                    <div
                      key={post.id}
                      onClick={() => setSelectedPostStats({ stats, title: post.title })}
                      style={{
                        background: '#131b2e',
                        border: '1px solid #1e293b',
                        borderRadius: '0.6rem',
                        padding: '0.65rem 0.85rem',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#38bdf8')}
                      onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#1e293b')}
                      title="Clic para ver detalle de gráficas y métricas de este post"
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                          <span
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              background: idx === 0 ? '#fbbf24' : idx === 1 ? '#cbd5e1' : idx === 2 ? '#d97706' : '#334155',
                              color: idx === 0 || idx === 1 || idx === 2 ? '#000' : '#fff',
                              fontSize: '0.7rem',
                              fontWeight: 800,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {idx + 1}
                          </span>
                          <span
                            style={{
                              fontSize: '0.85rem',
                              fontWeight: 600,
                              color: '#fff',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              maxWidth: '190px',
                            }}
                          >
                            {post.title}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#38bdf8' }}>
                            {stats.views} <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>vistas</span>
                          </span>
                          <span style={{ fontSize: '0.72rem', color: '#a78bfa', fontWeight: 600 }}>
                            ({stats.unique_sessions} únicos)
                          </span>
                        </div>
                      </div>

                      {/* Share progress bar */}
                      <div style={{ width: '100%', height: '5px', background: '#1e293b', borderRadius: '3px', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${Math.max(sharePct, stats.views > 0 ? 5 : 0)}%`,
                            height: '100%',
                            background: idx === 0 ? 'linear-gradient(90deg, #fbbf24, #f59e0b)' : 'linear-gradient(90deg, #38bdf8, #6366f1)',
                            borderRadius: '3px',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Entradas recientes table & Site status */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.75rem' }}>
        {/* Entradas recientes Table */}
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
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>MÉTRICAS / VISITAS</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>ACTUALIZADA</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, textAlign: 'right' }}>ACCIÓN</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPosts.map((p) => {
                    const st = fullStatsMap[p.id];
                    return (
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
                          {p.status === 'published' ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (st) {
                                  setSelectedPostStats({ stats: st, title: p.title });
                                } else {
                                  api.getPostStats(p.id).then((loaded) => {
                                    setSelectedPostStats({ stats: loaded, title: p.title });
                                  }).catch((err) => {
                                    alert('No se pudieron obtener métricas: ' + err.message);
                                  });
                                }
                              }}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                                background: 'rgba(56, 189, 248, 0.08)',
                                border: '1px solid rgba(56, 189, 248, 0.3)',
                                borderRadius: '0.45rem',
                                padding: '0.25rem 0.6rem',
                                color: '#38bdf8',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                              }}
                              title="Ver gráfica y analítica detallada"
                            >
                              <BarChart2 size={13} color="#38bdf8" />
                              <span>{st ? `${st.views} vistas` : 'Ver gráfica'}</span>
                            </button>
                          ) : (
                            <span style={{ color: '#475569', fontSize: '0.8rem' }}>—</span>
                          )}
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
                    );
                  })}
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
              Consejo de Métricas
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.5, margin: 0 }}>
              Haz clic en cualquier botón de <strong>Métricas</strong> o barra del ranking para ver la gráfica de visitas por día y el porcentaje de nuevos lectores.
            </p>
          </div>
        </div>
      </div>

      {/* Post Stats Modal with Full Graphs */}
      {selectedPostStats && (
        <PostStatsModal
          stats={selectedPostStats.stats}
          postTitle={selectedPostStats.title}
          onClose={() => setSelectedPostStats(null)}
        />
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
