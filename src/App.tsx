import { useState, useEffect } from 'react';
import { api } from './api';
import { LoginView } from './components/LoginView';
import { PostsManager } from './components/PostsManager';
import { LandingManager } from './components/LandingManager';
import { FileText, LayoutTemplate, LogOut, ExternalLink, Sparkles } from 'lucide-react';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(api.isAuthenticated());
  const [activeTab, setActiveTab] = useState<'posts' | 'landing'>('posts');

  useEffect(() => {
    const handleUnauthorized = () => setIsAuthenticated(false);
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  const handleLogout = () => {
    api.logout();
    setIsAuthenticated(false);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#090d16', color: '#f8fafc' }}>
      {/* Sidebar */}
      <aside style={{
        width: '260px',
        background: '#0d121f',
        borderRight: '1px solid #1e293b',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.5rem',
        boxSizing: 'border-box'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <div style={{
            width: '2.25rem',
            height: '2.25rem',
            borderRadius: '0.6rem',
            background: 'linear-gradient(135deg, #6366f1, #a855f7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: '0 0 12px rgba(99,102,241,0.5)'
          }}>
            <Sparkles size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.02em', color: '#fff' }}>CMS Studio</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Gestor de Contenidos</div>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <button
            onClick={() => setActiveTab('posts')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              borderRadius: '0.65rem',
              border: 'none',
              background: activeTab === 'posts' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              color: activeTab === 'posts' ? '#818cf8' : '#94a3b8',
              fontWeight: 600,
              fontSize: '0.925rem',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.15s ease'
            }}
          >
            <FileText size={18} />
            <span>Blog & Artículos</span>
          </button>

          <button
            onClick={() => setActiveTab('landing')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              borderRadius: '0.65rem',
              border: 'none',
              background: activeTab === 'landing' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              color: activeTab === 'landing' ? '#818cf8' : '#94a3b8',
              fontWeight: 600,
              fontSize: '0.925rem',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.15s ease'
            }}
          >
            <LayoutTemplate size={18} />
            <span>Landing & Portafolio</span>
          </button>

          <div style={{ marginTop: '1.5rem', borderTop: '1px solid #1e293b', paddingTop: '1.5rem' }}>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#475569', fontWeight: 700, paddingLeft: '0.5rem', marginBottom: '0.5rem' }}>
              Enlaces Rápidos
            </div>
            <a
              href={import.meta.env.VITE_BLOG_URL || "http://localhost:4321"}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.5rem',
                color: '#94a3b8',
                fontSize: '0.85rem',
                textDecoration: 'none'
              }}
            >
              <span>Ver Blog (Astro)</span>
              <ExternalLink size={14} />
            </a>
            <a
              href={`${import.meta.env.VITE_API_URL || "http://localhost:8000"}/docs`}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.5rem',
                color: '#94a3b8',
                fontSize: '0.85rem',
                textDecoration: 'none'
              }}
            >
              <span>Swagger API Docs</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </nav>

        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.75rem 1rem',
            borderRadius: '0.5rem',
            border: '1px solid #334155',
            background: 'transparent',
            color: '#f87171',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: 'pointer',
            marginTop: 'auto'
          }}
        >
          <LogOut size={16} /> Cerrar Sesión
        </button>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '2.5rem', overflowY: 'auto', maxHeight: '100vh', boxSizing: 'border-box' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          {activeTab === 'posts' ? <PostsManager /> : <LandingManager />}
        </div>
      </main>
    </div>
  );
}

export default App;
