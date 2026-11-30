import React, { useState } from 'react';
import type { PostStats } from '../api';
import { BarChart2, Users, Calendar, TrendingUp, X, Clock, Eye, Award } from 'lucide-react';

interface Props {
  stats: PostStats;
  postTitle?: string;
  onClose: () => void;
}

export const PostStatsModal: React.FC<Props> = ({ stats, postTitle, onClose }) => {
  const [hoveredDay, setHoveredDay] = useState<{ date: string; views: number } | null>(null);

  // Normalize daily data
  const rawDaily = stats.daily || [];
  // Sort by date ascending
  const dailyData = [...rawDaily].sort((a, b) => a.date.localeCompare(b.date));

  // Calculations
  const totalViews = stats.views || 0;
  const uniqueSessions = stats.unique_sessions || 0;
  const uniqueRate = totalViews > 0 ? Math.round((uniqueSessions / totalViews) * 100) : 0;

  // Find peak day
  const peakDay = dailyData.reduce<{ date: string; views: number } | null>((acc, d) => {
    if (!acc || d.views > acc.views) return d;
    return acc;
  }, null);

  // Max views for chart scaling (minimum 5 for nice scale)
  const maxDailyViews = Math.max(...dailyData.map((d) => d.views), 5);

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
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1060,
        padding: '1.25rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#0d1322',
          border: '1px solid #1e293b',
          borderRadius: '1.25rem',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '2rem',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7)',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '0.75rem',
                background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2) 0%, rgba(99, 102, 241, 0.2) 100%)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#38bdf8',
              }}
            >
              <BarChart2 size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.3rem', color: '#fff', fontWeight: 700 }}>
                Analítica y Métricas
              </h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                {postTitle ? (
                  <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{postTitle}</span>
                ) : (
                  `Entrada #${stats.post_id}`
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '0.5rem',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '0.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Primary KPIs Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '1rem',
            marginBottom: '1.75rem',
          }}
        >
          {/* Card 1: Total Views */}
          <div
            style={{
              background: '#131b2e',
              border: '1px solid #1e293b',
              borderRadius: '0.85rem',
              padding: '1.1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#38bdf8', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              <Eye size={15} /> Visitas Totales
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff' }}>
              {totalViews.toLocaleString()}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.25rem' }}>
              Lecturas acumuladas
            </div>
          </div>

          {/* Card 2: Unique Visitors */}
          <div
            style={{
              background: '#131b2e',
              border: '1px solid #1e293b',
              borderRadius: '0.85rem',
              padding: '1.1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#a78bfa', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              <Users size={15} /> Visitantes Únicos
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#a78bfa' }}>
              {uniqueSessions.toLocaleString()}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.25rem' }}>
              Sesiones individuales
            </div>
          </div>

          {/* Card 3: New Readers Rate */}
          <div
            style={{
              background: '#131b2e',
              border: '1px solid #1e293b',
              borderRadius: '0.85rem',
              padding: '1.1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#34d399', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              <TrendingUp size={15} /> Ratio Nuevos
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#34d399' }}>
              {uniqueRate}%
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.25rem' }}>
              De visitantes distintos
            </div>
          </div>

          {/* Card 4: Peak Day */}
          <div
            style={{
              background: '#131b2e',
              border: '1px solid #1e293b',
              borderRadius: '0.85rem',
              padding: '1.1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#fbbf24', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              <Award size={15} /> Día Pico
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fbbf24', lineHeight: 1.3 }}>
              {peakDay ? `${peakDay.views} vistas` : '—'}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.25rem' }}>
              {peakDay ? formatDateLabel(peakDay.date) : 'Sin datos'}
            </div>
          </div>
        </div>

        {/* Visual Chart: Daily Views Bar Chart */}
        <div
          style={{
            background: '#131b2e',
            border: '1px solid #1e293b',
            borderRadius: '1rem',
            padding: '1.5rem',
            marginBottom: '1.75rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Calendar size={16} color="#38bdf8" /> Tendencia de Visitas por Día
              </h4>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                Evolución diaria de visitas registradas en este post
              </p>
            </div>
            {hoveredDay && (
              <div
                style={{
                  background: 'rgba(56, 189, 248, 0.15)',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '0.4rem',
                  fontSize: '0.78rem',
                  color: '#38bdf8',
                  fontWeight: 600,
                }}
              >
                {formatDateLabel(hoveredDay.date)}: <strong>{hoveredDay.views} visitas</strong>
              </div>
            )}
          </div>

          {dailyData.length === 0 ? (
            <div
              style={{
                padding: '2.5rem 1rem',
                textAlign: 'center',
                color: '#64748b',
                fontSize: '0.875rem',
                background: 'rgba(15, 23, 42, 0.5)',
                borderRadius: '0.75rem',
                border: '1px dashed #334155',
              }}
            >
              <BarChart2 size={32} style={{ margin: '0 auto 0.75rem', opacity: 0.4 }} />
              <div>Aún no hay visitas registradas por día para este artículo.</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.35rem' }}>
                A medida que los usuarios lean tu artículo en el blog, las visitas se graficarán aquí automáticamente.
              </div>
            </div>
          ) : (
            <div>
              {/* SVG Chart */}
              <div style={{ width: '100%', height: '170px', position: 'relative' }}>
                <svg
                  width="100%"
                  height="100%"
                  viewBox={`0 0 ${Math.max(dailyData.length * 50, 300)} 150`}
                  preserveAspectRatio="none"
                  style={{ overflow: 'visible' }}
                >
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                    <linearGradient id="barHoverGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#67e8f9" />
                      <stop offset="100%" stopColor="#818cf8" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                    const y = 130 - pct * 110;
                    return (
                      <g key={idx}>
                        <line
                          x1="0"
                          y1={y}
                          x2="100%"
                          y2={y}
                          stroke="#1e293b"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                      </g>
                    );
                  })}

                  {/* Bars */}
                  {dailyData.map((d, idx) => {
                    const totalWidth = Math.max(dailyData.length * 50, 300);
                    const slotWidth = totalWidth / dailyData.length;
                    const barWidth = Math.min(Math.max(slotWidth * 0.55, 16), 38);
                    const barHeight = Math.max((d.views / maxDailyViews) * 110, 6);
                    const x = idx * slotWidth + (slotWidth - barWidth) / 2;
                    const y = 130 - barHeight;
                    const isHovered = hoveredDay?.date === d.date;

                    return (
                      <g
                        key={d.date}
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredDay(d)}
                        onMouseLeave={() => setHoveredDay(null)}
                      >
                        {/* Bar */}
                        <rect
                          x={x}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          rx="4"
                          fill={isHovered ? 'url(#barHoverGrad)' : 'url(#barGrad)'}
                          opacity={isHovered ? 1 : 0.88}
                        />

                        {/* Top Value Label if views > 0 */}
                        <text
                          x={x + barWidth / 2}
                          y={y - 5}
                          textAnchor="middle"
                          fill={isHovered ? '#38bdf8' : '#94a3b8'}
                          fontSize="10"
                          fontWeight="700"
                        >
                          {d.views}
                        </text>

                        {/* Date label at bottom */}
                        <text
                          x={x + barWidth / 2}
                          y={145}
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

              {/* Chart Legend */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '0.75rem',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid #1e293b',
                  fontSize: '0.75rem',
                  color: '#64748b',
                }}
              >
                <span>Días con actividad: <strong>{dailyData.length}</strong></span>
                <span>Pasa el cursor por las barras para ver detalle</span>
              </div>
            </div>
          )}
        </div>

        {/* Metadata & Details Card */}
        <div
          style={{
            background: '#111827',
            border: '1px solid #1e293b',
            borderRadius: '0.75rem',
            padding: '1rem 1.25rem',
            fontSize: '0.835rem',
            color: '#94a3b8',
            marginBottom: '1.75rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Clock size={14} color="#38bdf8" /> Última visita registrada:
            </span>
            <span style={{ color: '#fff', fontWeight: 600 }}>
              {stats.last_view_at ? new Date(stats.last_view_at).toLocaleString('es-MX', {
                dateStyle: 'medium',
                timeStyle: 'short',
              }) : 'Sin registros todavía'}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Motor de analítica:</span>
            <span style={{ color: '#34d399', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#34d399', display: 'inline-block' }} />
              Métricas GraphQL + MongoDB
            </span>
          </div>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '0.6rem',
            padding: '0.75rem',
            fontWeight: 600,
            fontSize: '0.9rem',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)',
            transition: 'opacity 0.15s ease',
          }}
        >
          Cerrar Analítica
        </button>
      </div>
    </div>
  );
};
