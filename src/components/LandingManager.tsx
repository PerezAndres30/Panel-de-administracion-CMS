import React, { useState, useEffect } from 'react';
import { api, type LandingStatus, type Technology, type Credential, type EventItem, type ProjectItem } from '../api';
import { Send, Trash2, CheckCircle2, AlertTriangle, Layers, Award, FolderGit2 } from 'lucide-react';

export const LandingManager: React.FC = () => {
  const [status, setStatus] = useState<LandingStatus | null>(null);
  const [techs, setTechs] = useState<Technology[]>([]);
  const [creds, setCreds] = useState<Credential[]>([]);
  const [, setEvents] = useState<EventItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form states for adding items
  const [newTech, setNewTech] = useState({ name: '', image_url: '/img/tech-docker.png', image_width: 360, image_height: 360 });
  const [newCred, setNewCred] = useState({ title: '', issuer: '', year: '2026', kind: 'certificate' as const });
  const [newProject, setNewProject] = useState({ title: '', description: '', tech: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [sData, tData, cData, eData, pData] = await Promise.all([
        api.getLandingStatus(),
        api.getTechnologies(),
        api.getCredentials(),
        api.getEvents(),
        api.getProjects()
      ]);
      setStatus(sData);
      setTechs(tData);
      setCreds(cData);
      setEvents(eData);
      setProjects(pData);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePublish = async () => {
    setPublishing(true);
    setMsg(null);
    try {
      await api.publishLanding();
      setMsg({ type: 'success', text: '¡Landing publicada! El Builder compilará y actualizará el sitio en GitHub Pages.' });
      loadData();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setPublishing(false);
    }
  };

  const handleAddTech = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createTechnology(newTech);
      setNewTech({ name: '', image_url: '/img/tech-docker.png', image_width: 360, image_height: 360 });
      setMsg({ type: 'success', text: 'Tecnología guardada. Recuerda publicar los cambios.' });
      loadData();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleDeleteTech = async (id: number) => {
    try {
      await api.deleteTechnology(id);
      loadData();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleAddCred = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCredential(newCred);
      setNewCred({ title: '', issuer: '', year: '2026', kind: 'certificate' });
      setMsg({ type: 'success', text: 'Certificación guardada. Recuerda publicar los cambios.' });
      loadData();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleDeleteCred = async (id: number) => {
    try {
      await api.deleteCredential(id);
      loadData();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const techList = newProject.tech.split(',').map(s => s.trim()).filter(Boolean);
      await api.createProject({ title: newProject.title, description: newProject.description, tech: techList });
      setNewProject({ title: '', description: '', tech: '' });
      setMsg({ type: 'success', text: 'Proyecto guardado.' });
      loadData();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleDeleteProject = async (id: number) => {
    try {
      await api.deleteProject(id);
      loadData();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      {/* Status banner */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.8)',
        border: '1px solid #1e293b',
        borderRadius: '1rem',
        padding: '1.5rem',
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.25rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: '#fff' }}>
              Portafolio / Landing Page
            </h2>
            {status?.has_unpublished_changes ? (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.75rem',
                padding: '0.2rem 0.6rem',
                borderRadius: '9999px',
                background: 'rgba(234, 179, 8, 0.15)',
                color: '#facc15',
                border: '1px solid rgba(234, 179, 8, 0.3)'
              }}>
                <AlertTriangle size={14} /> Cambios sin publicar
              </span>
            ) : (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.75rem',
                padding: '0.2rem 0.6rem',
                borderRadius: '9999px',
                background: 'rgba(34, 197, 94, 0.15)',
                color: '#4ade80',
                border: '1px solid rgba(34, 197, 94, 0.3)'
              }}>
                <CheckCircle2 size={14} /> Todo publicado
              </span>
            )}
          </div>
          <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>
            {status?.has_unpublished_changes 
              ? 'Has realizado cambios que no están en producción todavía.'
              : 'El contenido mostrado coincide con la última compilación en GitHub Pages.'}
          </p>
        </div>

        <button
          onClick={handlePublish}
          disabled={publishing}
          style={{
            background: 'linear-gradient(135deg, #10b981, #059669)',
            color: '#fff',
            border: 'none',
            borderRadius: '0.5rem',
            padding: '0.75rem 1.5rem',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: publishing ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
            opacity: publishing ? 0.7 : 1
          }}
        >
          <Send size={18} />
          {publishing ? 'Publicando Landing...' : 'Publicar Landing a GitHub Pages'}
        </button>
      </div>

      {msg && (
        <div style={{
          padding: '0.75rem 1rem',
          borderRadius: '0.5rem',
          marginBottom: '1.5rem',
          fontSize: '0.9rem',
          background: msg.type === 'success' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          color: msg.type === 'success' ? '#86efac' : '#fca5a5',
          border: `1px solid ${msg.type === 'success' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
        }}>
          {msg.text}
        </div>
      )}

      {/* Grid de Secciones */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        
        {/* Tecnologías */}
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b', borderRadius: '0.75rem', padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Layers size={20} color="#818cf8" />
            <h3 style={{ margin: 0, color: '#fff', fontSize: '1.15rem', fontWeight: 700 }}>
              Tecnologías ({techs.length})
            </h3>
          </div>

          <form onSubmit={handleAddTech} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input
              type="text"
              required
              placeholder="Nombre (ej. Docker, Python)"
              value={newTech.name}
              onChange={(e) => setNewTech({ ...newTech, name: e.target.value })}
              style={{ flex: 1, padding: '0.5rem 0.75rem', borderRadius: '0.4rem', background: '#090d16', border: '1px solid #334155', color: '#fff', fontSize: '0.85rem' }}
            />
            <button
              type="submit"
              style={{ background: '#6366f1', color: '#fff', border: 'none', borderRadius: '0.4rem', padding: '0.5rem 0.85rem', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}
            >
              Agregar
            </button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {techs.map(t => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#1e293b', padding: '0.35rem 0.75rem', borderRadius: '9999px', fontSize: '0.85rem', color: '#cbd5e1' }}>
                <span>{t.name}</span>
                <Trash2 size={14} color="#f87171" style={{ cursor: 'pointer' }} onClick={() => handleDeleteTech(t.id)} />
              </div>
            ))}
          </div>
        </div>

        {/* Certificaciones y Cursos */}
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b', borderRadius: '0.75rem', padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Award size={20} color="#f59e0b" />
            <h3 style={{ margin: 0, color: '#fff', fontSize: '1.15rem', fontWeight: 700 }}>
              Certificaciones & Cursos ({creds.length})
            </h3>
          </div>

          <form onSubmit={handleAddCred} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                required
                placeholder="Título del certificado"
                value={newCred.title}
                onChange={(e) => setNewCred({ ...newCred, title: e.target.value })}
                style={{ flex: 2, padding: '0.5rem 0.75rem', borderRadius: '0.4rem', background: '#090d16', border: '1px solid #334155', color: '#fff', fontSize: '0.85rem' }}
              />
              <input
                type="text"
                required
                placeholder="Emisor"
                value={newCred.issuer}
                onChange={(e) => setNewCred({ ...newCred, issuer: e.target.value })}
                style={{ flex: 1, padding: '0.5rem 0.75rem', borderRadius: '0.4rem', background: '#090d16', border: '1px solid #334155', color: '#fff', fontSize: '0.85rem' }}
              />
              <button
                type="submit"
                style={{ background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '0.4rem', padding: '0.5rem 0.85rem', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}
              >
                Agregar
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '200px', overflowY: 'auto' }}>
            {creds.map(c => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e293b', padding: '0.5rem 0.75rem', borderRadius: '0.4rem', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ color: '#fff', fontWeight: 600 }}>{c.title}</span>
                  <span style={{ color: '#94a3b8' }}> — {c.issuer} ({c.year})</span>
                </div>
                <Trash2 size={15} color="#f87171" style={{ cursor: 'pointer' }} onClick={() => handleDeleteCred(c.id)} />
              </div>
            ))}
          </div>
        </div>

        {/* Proyectos Destacados */}
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b', borderRadius: '0.75rem', padding: '1.25rem', gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <FolderGit2 size={20} color="#ec4899" />
            <h3 style={{ margin: 0, color: '#fff', fontSize: '1.15rem', fontWeight: 700 }}>
              Proyectos Destacados ({projects.length})
            </h3>
          </div>

          <form onSubmit={handleAddProject} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr auto', gap: '0.5rem', marginBottom: '1rem' }}>
            <input
              type="text"
              required
              placeholder="Nombre del proyecto"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              style={{ padding: '0.5rem 0.75rem', borderRadius: '0.4rem', background: '#090d16', border: '1px solid #334155', color: '#fff', fontSize: '0.85rem' }}
            />
            <input
              type="text"
              required
              placeholder="Descripción corta"
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              style={{ padding: '0.5rem 0.75rem', borderRadius: '0.4rem', background: '#090d16', border: '1px solid #334155', color: '#fff', fontSize: '0.85rem' }}
            />
            <input
              type="text"
              placeholder="Tech (separadas por coma)"
              value={newProject.tech}
              onChange={(e) => setNewProject({ ...newProject, tech: e.target.value })}
              style={{ padding: '0.5rem 0.75rem', borderRadius: '0.4rem', background: '#090d16', border: '1px solid #334155', color: '#fff', fontSize: '0.85rem' }}
            />
            <button
              type="submit"
              style={{ background: '#ec4899', color: '#fff', border: 'none', borderRadius: '0.4rem', padding: '0.5rem 1rem', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}
            >
              Agregar Proyecto
            </button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
            {projects.map(p => (
              <div key={p.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem', padding: '1rem', position: 'relative' }}>
                <Trash2
                  size={15}
                  color="#f87171"
                  style={{ position: 'absolute', top: '1rem', right: '1rem', cursor: 'pointer' }}
                  onClick={() => handleDeleteProject(p.id)}
                />
                <h4 style={{ margin: '0 0 0.35rem', color: '#fff', fontSize: '0.95rem' }}>{p.title}</h4>
                <p style={{ margin: '0 0 0.5rem', color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.4 }}>{p.description}</p>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {p.tech?.map(t => (
                    <span key={t} style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.06)', padding: '0.15rem 0.45rem', borderRadius: '4px', color: '#cbd5e1' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
