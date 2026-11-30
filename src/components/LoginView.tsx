import React, { useState } from 'react';
import { api } from '../api';
import { Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

interface Props {
  onLoginSuccess: () => void;
}

export const LoginView: React.FC<Props> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('admin@test.com');
  const [password, setPassword] = useState('secreto123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.login(email, password);
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background: '#fff7ed',
        backgroundImage: 'radial-gradient(circle at 50% 25%, rgba(255, 122, 89, 0.12) 0%, transparent 65%)',
        color: '#2a2437',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#ffffff',
          border: '1px solid #f0dcc8',
          borderRadius: '1.5rem',
          padding: '2.5rem',
          boxShadow: '0 20px 45px -10px rgba(42, 36, 55, 0.08)',
        }}
      >
        {/* Brand with Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '2rem' }}>
          <div
            style={{
              width: '2.75rem',
              height: '2.75rem',
              background: '#2a2437',
              borderRadius: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              boxShadow: '0 4px 14px rgba(42, 36, 55, 0.2)',
            }}
          >
            <img
              src="/img/logo.png"
              alt="AnData"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/img/logo-dark.png';
              }}
            />
          </div>
          <div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#2a2437', lineHeight: 1.1 }}>
              AnData
            </div>
            <div style={{ fontSize: '0.78rem', color: '#ff7a59', fontWeight: 600 }}>
              Panel de Administración
            </div>
          </div>
        </div>

        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.5rem', color: '#2a2437', letterSpacing: '-0.02em' }}>
          Iniciar sesión
        </h1>
        <p style={{ color: '#5e566e', fontSize: '0.9rem', margin: '0 0 1.75rem', lineHeight: 1.5 }}>
          Accede al panel para gestionar tus publicaciones, analíticas y portafolio.
        </p>

        {error && (
          <div
            style={{
              background: '#fdebd8',
              border: '1px solid #fed7aa',
              borderRadius: '0.75rem',
              padding: '0.75rem 1rem',
              color: '#b8400f',
              fontSize: '0.875rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#2a2437', marginBottom: '0.5rem' }}>
              Correo electrónico
            </label>
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#8a8296',
                  display: 'flex',
                }}
              >
                <Mail size={18} />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                required
                style={{
                  width: '100%',
                  background: '#fffbf7',
                  border: '1px solid #f0dcc8',
                  borderRadius: '0.75rem',
                  padding: '0.75rem 1rem 0.75rem 2.75rem',
                  color: '#2a2437',
                  fontSize: '0.95rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#ff7a59')}
                onBlur={(e) => (e.target.style.borderColor = '#f0dcc8')}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#2a2437', marginBottom: '0.5rem' }}>
              Contraseña
            </label>
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#8a8296',
                  display: 'flex',
                }}
              >
                <Lock size={18} />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={{
                  width: '100%',
                  background: '#fffbf7',
                  border: '1px solid #f0dcc8',
                  borderRadius: '0.75rem',
                  padding: '0.75rem 1rem 0.75rem 2.75rem',
                  color: '#2a2437',
                  fontSize: '0.95rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#ff7a59')}
                onBlur={(e) => (e.target.style.borderColor = '#f0dcc8')}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '0.75rem',
              background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0.75rem',
              padding: '0.85rem',
              fontSize: '0.95rem',
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              boxShadow: '0 4px 16px rgba(255, 122, 89, 0.35)',
              opacity: loading ? 0.7 : 1,
              transition: 'opacity 0.15s ease',
            }}
          >
            {loading ? 'Iniciando sesión...' : 'Entrar al panel'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
};
