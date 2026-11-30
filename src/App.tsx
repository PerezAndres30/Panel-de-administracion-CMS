import { useState, useEffect } from 'react';
import { api, type Post } from './api';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { PostsManager } from './components/PostsManager';
import { TaxonomiesView } from './components/TaxonomiesView';
import { LandingManager } from './components/LandingManager';
import { PostEditor } from './components/PostEditor';
import {
  LayoutDashboard,
  FileText,
  Tags,
  Activity,
  LogOut,
  ExternalLink
} from 'lucide-react';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(api.isAuthenticated());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'posts' | 'taxonomies' | 'landing'>('dashboard');
  const [editingPost, setEditingPost] = useState<Partial<Post> | null>(null);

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
      {/* Sidebar matching Figma "Barra lateral CMS" */}
      <aside
        style={{
          width: '260px',
          background: '#0d121f',
          borderRight: '1px solid #1e293b',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.5rem',
          boxSizing: 'border-box',
          flexShrink: 0,
        }}
      >
        {/* Brand matching Figma */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <div
            style={{
              width: '2.25rem',
              height: '2.25rem',
              borderRadius: '0.6rem',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 800,
              fontSize: '1.1rem',
              boxShadow: '0 0 12px rgba(99,102,241,0.4)',
            }}
          >
            B
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.02em', color: '#fff' }}>
              Mi blog · CMS
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Panel de Control</div>
          </div>
        </div>

        {/* Navigation Items matching Figma */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
          <button
            onClick={() => setActiveTab('dashboard')}
            style={navItemStyle(activeTab === 'dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('posts')}
            style={navItemStyle(activeTab === 'posts')}
          >
            <FileText size={18} />
            <span>Entradas</span>
          </button>

          <button
            onClick={() => setActiveTab('taxonomies')}
            style={navItemStyle(activeTab === 'taxonomies')}
          >
            <Tags size={18} />
            <span>Categorías y etiquetas</span>
          </button>

          <button
            onClick={() => setActiveTab('landing')}
            style={navItemStyle(activeTab === 'landing')}
          >
            <Activity size={18} />
            <span>Estado del sitio</span>
          </button>

          {/* Quick External Links */}
          <div style={{ marginTop: '2rem', borderTop: '1px solid #1e293b', paddingTop: '1.5rem' }}>
            <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#475569', fontWeight: 700, paddingLeft: '0.5rem', marginBottom: '0.6rem' }}>
              Enlaces Rápidos
            </div>
            <a
              href={import.meta.env.VITE_LANDING_URL || 'https://perezandres30.github.io/Landing_Presentation/'}
              target="_blank"
              rel="noreferrer"
              style={linkStyle}
            >
              <span>Ver Landing</span>
              <ExternalLink size={14} />
            </a>
            <a
              href={import.meta.env.VITE_BLOG_URL || 'https://perezandres30.github.io/blog/'}
              target="_blank"
              rel="noreferrer"
              style={linkStyle}
            >
              <span>Ver Blog</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </nav>

        {/* Logout button */}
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
            marginTop: 'auto',
          }}
        >
          <LogOut size={16} /> Cerrar Sesión
        </button>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '2.5rem', overflowY: 'auto', maxHeight: '100vh', boxSizing: 'border-box' }}>
        <div style={{ maxWidth: '1180px', margin: '0 auto' }}>
          {activeTab === 'dashboard' && (
            <DashboardView
              onNewPost={() => setEditingPost({ title: '', slug: '', excerpt: '', body_md: '', cover_url: '' })}
              onEditPost={(post) => setEditingPost(post)}
              onViewPosts={() => setActiveTab('posts')}
            />
          )}
          {activeTab === 'posts' && <PostsManager />}
          {activeTab === 'taxonomies' && <TaxonomiesView />}
          {activeTab === 'landing' && <LandingManager />}
        </div>
      </main>

      {/* Global Post Editor Modal if triggered from Dashboard */}
      {editingPost && (
        <PostEditor
          initialPost={editingPost}
          onClose={() => setEditingPost(null)}
          onSaveSuccess={() => {
            setEditingPost(null);
            setActiveTab('posts');
          }}
        />
      )}
    </div>
  );
}

const navItemStyle = (isActive: boolean): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  padding: '0.75rem 1rem',
  borderRadius: '0.65rem',
  border: 'none',
  background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
  color: isActive ? '#818cf8' : '#94a3b8',
  fontWeight: 600,
  fontSize: '0.9rem',
  cursor: 'pointer',
  textAlign: 'left',
  transition: 'all 0.15s ease',
  width: '100%',
});

const linkStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0.5rem',
  color: '#94a3b8',
  fontSize: '0.825rem',
  textDecoration: 'none',
};

export default App;
