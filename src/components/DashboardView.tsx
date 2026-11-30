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
          <h2 style={{ fontSize: '1.85rem', fontWeight: 800, margin: '0 0 0.35rem', color: '#2a2437', letterSpacing: '-0.02em' }}>
            Dashboard
          </h2>
          <p style={{ color: '#5e566e', fontSize: '0.95rem', margin: 0 }}>
            Resumen general del estado de tus artículos y analítica del sitio
          </p>
        </div>
        <button
          onClick={onNewPost}
          style={{
            background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '0.75rem',
            padding: '0.75rem 1.35rem',
            fontSize: '0.9rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            boxShadow: '0 4px 14px rgba(255, 122, 89, 0.35)',
            transition: 'opacity 0.15s ease',
          }}
        >
          <Plus size={18} /> Nueva entrada
        </button>
      </div>

      {/* Primary KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div style={kpiCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#5e566e', fontWeight: 600 }}>Total de entradas</span>
            <div style={{ ...iconContainerStyle, color: '#ff7a59', background: 'rgba(255, 122, 89, 0.12)' }}>
              <FileText size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.1rem', fontWeight: 800, color: '#2a2437' }}>{loading ? '...' : totalCount}</div>
          <div style={{ fontSize: '0.78rem', color: '#5e566e', marginTop: '0.35rem' }}>
            {publishedCount} publicadas · {draftCount} borradores
          </div>
        </div>

        <div style={kpiCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#5e566e', fontWeight: 600 }}>Publicadas</span>
            <div style={{ ...iconContainerStyle, color: '#0f6b60', background: '#dcf3ee' }}>
              <Globe size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.1rem', fontWeight: 800, color: '#0f6b60' }}>{loading ? '...' : publishedCount}</div>
          <div style={{ fontSize: '0.78rem', color: '#5e566e', marginTop: '0.35rem' }}>Visibles en el blog estático</div>
        </div>

        <div style={kpiCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#5e566e', fontWeight: 600 }}>Visitas Totales</span>
            <div style={{ ...iconContainerStyle, color: '#ff7a59', background: 'rgba(255, 122, 89, 0.12)' }}>
              <Eye size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.1rem', fontWeight: 800, color: '#ff7a59' }}>
            {loading ? '...' : totalViews.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#5e566e', marginTop: '0.35rem' }}>
            {totalViews > 0 ? 'Lecturas registradas en vivo' : 'Esperando visitas al blog'}
          </div>
        </div>

        <div style={kpiCardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#5e566e', fontWeight: 600 }}>Visitantes Únicos</span>
            <div style={{ ...iconContainerStyle, color: '#2a2437', background: 'rgba(42, 36, 55, 0.08)' }}>
              <Users size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2.1rem', fontWeight: 800, color: '#2a2437' }}>
            {loading ? '...' : totalUnique.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#5e566e', marginTop: '0.35rem' }}>
            Sesiones únicas de lectores
          </div>
        </div>
      </div>

      {/* Analytics & Charts Section */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #f0dcc8',
          borderRadius: '1.25rem',
          padding: '1.75rem',
          marginBottom: '2rem',
          boxShadow: '0 4px 20px rgba(42, 36, 55, 0.04)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '30px', height: '30px', borderRadius: '0.5rem', background: 'rgba(255, 122, 89, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ff7a59' }}>
                <BarChart2 size={18} />
              </div>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#2a2437' }}>
                Analítica del Blog en Tiempo Real
              </h3>
            </div>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#5e566e' }}>
              Tendencia de tráfico acumulado y artículos de mayor rendimiento
            </p>
          </div>

          {/* Quick stats pills */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ background: '#fdebd8', padding: '0.4rem 0.85rem', borderRadius: '0.5rem', border: '1px solid #fed7aa', fontSize: '0.8rem', color: '#2a2437' }}>
              Promedio/Post: <strong style={{ color: '#b8400f' }}>{publishedCount > 0 ? (totalViews / publishedCount).toFixed(1) : 0}</strong> visitas
            </div>
            {peakDay && (
              <div style={{ background: '#dcf3ee', padding: '0.4rem 0.85rem', borderRadius: '0.5rem', border: '1px solid #b7e8de', fontSize: '0.8rem', color: '#0f6b60' }}>
                Día Pico: <strong>{formatDateLabel(peakDay.date)}</strong> ({peakDay.views})
              </div>
            )}
          </div>
        </div>

        {/* Two-column layout: Visual Chart + Top Posts Ranking */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.75rem' }}>
          {/* Column 1: SVG Trend Chart */}
          <div
            style={{
              background: '#fffbf7',
              border: '1px solid #f0dcc8',
              borderRadius: '1rem',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#2a2437', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <TrendingUp size={16} color="#ff7a59" /> Tendencia de Visitas Diarias
              </span>
              {chartHoverDay && (
                <span style={{ fontSize: '0.78rem', color: '#b8400f', fontWeight: 700, background: '#fdebd8', padding: '0.2rem 0.55rem', borderRadius: '0.35rem', border: '1px solid #fed7aa' }}>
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
                  color: '#5e566e',
                  fontSize: '0.85rem',
                  border: '1px dashed #f0dcc8',
                  borderRadius: '0.75rem',
                  padding: '1rem',
                  textAlign: 'center',
                }}
              >
                <Calendar size={28} style={{ opacity: 0.35, marginBottom: '0.5rem', color: '#ff7a59' }} />
                <span style={{ fontWeight: 600, color: '#2a2437' }}>No hay registros diarios suficientes aún.</span>
                <span style={{ fontSize: '0.75rem', color: '#5e566e', marginTop: '0.25rem' }}>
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
                      <stop offset="0%" stopColor="#ff7a59" />
                      <stop offset="100%" stopColor="#e05330" />
                    </linearGradient>
                    <linearGradient id="mainChartHover" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ff8f73" />
                      <stop offset="100%" stopColor="#ff6440" />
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
                        stroke="#f0dcc8"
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
                          opacity={isHovered ? 1 : 0.9}
                        />
                        <text
                          x={x + barWidth / 2}
                          y={y - 4}
                          textAnchor="middle"
                          fill={isHovered ? '#b8400f' : '#2a2437'}
                          fontSize="9"
                          fontWeight="700"
                        >
                          {d.views}
                        </text>
                        <text
                          x={x + barWidth / 2}
                          y={142}
                          textAnchor="middle"
                          fill={isHovered ? '#2a2437' : '#5e566e'}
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

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#5e566e', marginTop: '0.75rem', borderTop: '1px solid #f0dcc8', paddingTop: '0.65rem' }}>
              <span>Días con actividad: <strong style={{ color: '#2a2437' }}>{aggregatedDaily.length}</strong></span>
              <span>Total acumulado: <strong style={{ color: '#ff7a59' }}>{totalViews}</strong></span>
            </div>
          </div>

          {/* Column 2: Top Posts Performance Ranking */}
          <div
            style={{
              background: '#fffbf7',
              border: '1px solid #f0dcc8',
              borderRadius: '1rem',
              padding: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#2a2437', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Award size={16} color="#ff7a59" /> Entradas Más Leídas (Top 5)
              </span>
              <span style={{ fontSize: '0.75rem', color: '#5e566e' }}>Por visitas totales</span>
            </div>

            {topPosts.length === 0 ? (
              <div style={{ color: '#5e566e', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 1rem' }}>
                No hay artículos publicados aún para mostrar en el ranking.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {topPosts.map(({ post, stats }, idx) => {
                  const sharePct = totalViews > 0 ? Math.round(((stats.views || 0) / totalViews) * 100) : 0;
                  return (
                    <div
                      key={post.id}
                      onClick={() => setSelectedPostStats({ stats, title: post.title })}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #f0dcc8',
                        borderRadius: '0.75rem',
                        padding: '0.75rem 0.85rem',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#ff7a59';
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#f0dcc8';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                      title="Clic para ver detalle de gráficas y métricas de este post"
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                          <span
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              background: idx === 0 ? '#ff7a59' : idx === 1 ? '#fdebd8' : idx === 2 ? '#dcf3ee' : '#f1f0f4',
                              color: idx === 0 ? '#ffffff' : idx === 1 ? '#b8400f' : idx === 2 ? '#0f6b60' : '#2a2437',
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
                              fontWeight: 700,
                              color: '#2a2437',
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
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ff7a59' }}>
                            {stats.views} <span style={{ fontSize: '0.72rem', color: '#5e566e' }}>vistas</span>
                          </span>
                          <span style={{ fontSize: '0.72rem', color: '#5e566e', fontWeight: 600 }}>
                            ({stats.unique_sessions} únicos)
                          </span>
                        </div>
                      </div>

                      {/* Share progress bar */}
                      <div style={{ width: '100%', height: '5px', background: '#fdebd8', borderRadius: '3px', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${Math.max(sharePct, stats.views > 0 ? 5 : 0)}%`,
                            height: '100%',
                            background: idx === 0 ? 'linear-gradient(90deg, #ff7a59, #b8400f)' : 'linear-gradient(90deg, #ff7a59, #2a2437)',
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
            background: '#ffffff',
            border: '1px solid #f0dcc8',
            borderRadius: '1.25rem',
            padding: '1.5rem',
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(42, 36, 55, 0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#2a2437' }}>
              Entradas recientes
            </h3>
            <button
              onClick={onViewPosts}
              style={{
                background: 'none',
                border: 'none',
                color: '#ff7a59',
                fontSize: '0.85rem',
                fontWeight: 700,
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
            <div style={{ color: '#5e566e', padding: '1.5rem 0' }}>Cargando entradas...</div>
          ) : recentPosts.length === 0 ? (
            <div style={{ color: '#5e566e', padding: '2rem 0', textAlign: 'center' }}>
              No hay entradas aún. ¡Crea la primera!
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #f0dcc8', fontSize: '0.75rem', color: '#5e566e', textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 700 }}>TÍTULO</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 700 }}>ESTADO</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 700 }}>MÉTRICAS / VISITAS</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 700 }}>ACTUALIZADA</th>
                    <th style={{ padding: '0.75rem 0.5rem', fontWeight: 700, textAlign: 'right' }}>ACCIÓN</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPosts.map((p) => {
                    const st = fullStatsMap[p.id];
                    return (
                      <tr
                        key={p.id}
                        style={{ borderBottom: '1px solid #f5e6d8', fontSize: '0.875rem' }}
                      >
                        <td style={{ padding: '0.85rem 0.5rem', fontWeight: 700, color: '#2a2437' }}>
                          {p.title}
                        </td>
                        <td style={{ padding: '0.85rem 0.5rem' }}>
                          <span
                            style={{
                              padding: '0.2rem 0.6rem',
                              borderRadius: '9999px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              background:
                                p.status === 'published'
                                  ? '#dcf3ee'
                                  : p.status === 'archived'
                                  ? '#f1f0f4'
                                  : '#fdebd8',
                              color:
                                p.status === 'published'
                                  ? '#0f6b60'
                                  : p.status === 'archived'
                                  ? '#5e566e'
                                  : '#b8400f',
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
                                background: '#fdebd8',
                                border: '1px solid #fed7aa',
                                borderRadius: '0.45rem',
                                padding: '0.25rem 0.6rem',
                                color: '#b8400f',
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                              }}
                              title="Ver gráfica y analítica detallada"
                            >
                              <BarChart2 size={13} color="#b8400f" />
                              <span>{st ? `${st.views} vistas` : 'Ver gráfica'}</span>
                            </button>
                          ) : (
                            <span style={{ color: '#8a8296', fontSize: '0.8rem' }}>—</span>
                          )}
                        </td>
                        <td style={{ padding: '0.85rem 0.5rem', color: '#5e566e', fontSize: '0.8rem' }}>
                          {new Date(p.updated_at).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}
                        </td>
                        <td style={{ padding: '0.85rem 0.5rem', textAlign: 'right' }}>
                          <button
                            onClick={() => onEditPost(p)}
                            style={{
                              background: '#fdebd8',
                              color: '#2a2437',
                              border: '1px solid #fed7aa',
                              borderRadius: '0.45rem',
                              padding: '0.35rem 0.75rem',
                              fontSize: '0.78rem',
                              fontWeight: 600,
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
              background: '#2a2437',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '1.25rem',
              padding: '1.5rem',
              color: '#ffffff',
            }}
          >
            <h4 style={{ margin: '0 0 0.85rem', fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
              Sitio en Producción
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#c4bccc', lineHeight: 1.5, margin: '0 0 1.25rem' }}>
              Tu blog corre en un pipeline estático. Al publicar una entrada, el Builder genera los archivos estáticos en GitHub Pages.
            </p>
            <a
              href={import.meta.env.VITE_BLOG_URL || 'https://perezandres30.github.io/blog/'}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                background: '#ff7a59',
                color: '#2a2437',
                border: 'none',
                padding: '0.65rem 1.15rem',
                borderRadius: '0.65rem',
                fontSize: '0.85rem',
                fontWeight: 700,
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(255, 122, 89, 0.35)',
              }}
            >
              Abrir Blog Público <ArrowUpRight size={15} />
            </a>
          </div>

          <div
            style={{
              background: '#fdebd8',
              border: '1px solid #fed7aa',
              borderRadius: '1.25rem',
              padding: '1.5rem',
            }}
          >
            <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.95rem', fontWeight: 800, color: '#2a2437' }}>
              Consejo de Métricas
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#5e566e', lineHeight: 1.5, margin: 0 }}>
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
  background: '#ffffff',
  border: '1px solid #f0dcc8',
  borderRadius: '1.25rem',
  padding: '1.25rem',
  boxShadow: '0 4px 20px rgba(42, 36, 55, 0.04)',
};

const iconContainerStyle: React.CSSProperties = {
  width: '36px',
  height: '36px',
  borderRadius: '0.65rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
