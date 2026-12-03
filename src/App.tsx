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
    <div style={{ display: 'flex', minHeight: '100vh', background: '#fff7ed', color: '#2a2437' }}>
      {/* Sidebar with Landing's deep plum brand styling */}
      <aside
        style={{
          width: '260px',
          background: '#2a2437',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.5rem',
          boxSizing: 'border-box',
          flexShrink: 0,
        }}
      >
        {/* Brand with Landing Logo & AnData Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '2.5rem' }}>
          <div
            style={{
              width: '2.5rem',
              height: '2.5rem',
              borderRadius: '0.75rem',
              background: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)',
              flexShrink: 0,
            }}
          >
            <img
              src="/img/logo-dark.png"
              alt="AnData Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/img/logo.png';
              }}
            />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em', color: '#ffffff' }}>
              AnData
            </div>
            <div style={{ fontSize: '0.75rem', color: '#ff7a59', fontWeight: 600 }}>Panel Editorial</div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', flex: 1 }}>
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
          <div style={{ marginTop: '2rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '1.25rem' }}>
            <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#a39cb0', fontWeight: 700, paddingLeft: '0.5rem', marginBottom: '0.6rem' }}>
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
              <span>Ver Blog AnData</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </nav>

        {/* User Profile Card with yo.jpg */}
        <div
          style={{
            marginTop: 'auto',
            marginBottom: '1rem',
            padding: '0.65rem 0.75rem',
            background: 'rgba(255, 255, 255, 0.06)',
            borderRadius: '0.75rem',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
          }}
        >
          <img
            src="/img/yo.jpg"
            alt="Andrés Pérez"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid #ff7a59',
              flexShrink: 0,
            }}
          />
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Andrés Pérez
            </div>
            <div style={{ fontSize: '0.72rem', color: '#ff7a59', fontWeight: 600 }}>
              {api.getRole() === 'editor' ? 'Editor' : 'Administrador'}
            </div>
          </div>
        </div>

        {/* Logout button */}
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.65rem 1rem',
            borderRadius: '0.6rem',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            background: 'rgba(239, 68, 68, 0.1)',
            color: '#fca5a5',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <LogOut size={16} /> Cerrar Sesión
        </button>
      </aside>

      {/* Main Content Area in Landing's Warm Cream */}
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
  borderRadius: '0.75rem',
  border: 'none',
  background: isActive ? '#ff7a59' : 'transparent',
  color: isActive ? '#2a2437' : '#e2dbe8',
  fontWeight: isActive ? 700 : 500,
  fontSize: '0.9rem',
  cursor: 'pointer',
  textAlign: 'left',
  transition: 'all 0.15s ease',
  width: '100%',
  boxShadow: isActive ? '0 4px 14px rgba(255, 122, 89, 0.35)' : 'none',
});

const linkStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0.55rem 0.75rem',
  borderRadius: '0.5rem',
  color: '#c4bccc',
  fontSize: '0.825rem',
  textDecoration: 'none',
  transition: 'all 0.15s ease',
};

export default App;
