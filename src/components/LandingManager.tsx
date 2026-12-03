import React, { useState, useEffect, useRef } from 'react';
import {
  api,
  type LandingStatus,
  type Technology,
  type Credential,
  type EventItem,
  type ProjectItem
} from '../api';
import {
  Send,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Award,
  FolderGit2,
  Calendar,
  Upload,
  Plus
} from 'lucide-react';

export const LandingManager: React.FC = () => {
  const [status, setStatus] = useState<LandingStatus | null>(null);
  const [techs, setTechs] = useState<Technology[]>([]);
  const [creds, setCreds] = useState<Credential[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [_loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form states for adding items
  const [newTech, setNewTech] = useState({
    name: '',
    image_url: '',
    image_width: 360,
    image_height: 360
  });
  const [techUploading, setTechUploading] = useState(false);
  const techFileInputRef = useRef<HTMLInputElement>(null);

  const [newCred, setNewCred] = useState({
    title: '',
    issuer: '',
    year: '2026',
    kind: 'certificate' as const
  });

  const [newEvent, setNewEvent] = useState({
    tag: '',
    title: '',
    description: '',
    image_url: '',
    image_alt: 'Foto del evento',
  });
  const [eventUploading, setEventUploading] = useState(false);
  const eventFileInputRef = useRef<HTMLInputElement>(null);

  const [newProject, setNewProject] = useState({ title: '', description: '', tech: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [st, t, c, e, p] = await Promise.all([
        api.getLandingStatus(),
        api.getTechnologies(),
        api.getCredentials(),
        api.getEvents(),
        api.getProjects(),
      ]);
      setStatus(st);
      setTechs(t || []);
      setCreds(c || []);
      setEvents(e || []);
      setProjects(p || []);
    } catch (err: any) {
      console.error(err);
      setMsg({ type: 'error', text: 'Error al cargar datos del portafolio: ' + err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      await api.publishLanding();
      // 202: el CMS solo avisó al Builder; compilar y subir a GitHub Pages tarda unos minutos
      setMsg({ type: 'success', text: 'Publicación solicitada. La landing se actualizará en GitHub Pages en unos minutos.' });
      loadData();
    } catch (err: any) {
      setMsg({ type: 'error', text: 'Error al publicar: ' + err.message });
    } finally {
      setPublishing(false);
    }
  };

  // Upload image helper for Technology
  const handleUploadTechImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTechUploading(true);
    try {
      const url = await api.uploadImage(file);
      setNewTech(prev => ({ ...prev, image_url: url }));
    } catch (err: any) {
      alert('Error al subir imagen: ' + err.message);
    } finally {
      setTechUploading(false);
      if (techFileInputRef.current) techFileInputRef.current.value = '';
    }
  };

  const handleAddTech = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTech.name.trim() || !newTech.image_url.trim()) {
      alert('Nombre e imagen de la tecnología son requeridos');
      return;
    }
    try {
      await api.createTechnology(newTech);
      setNewTech({
        name: '',
        image_url: '',
        image_width: 360,
        image_height: 360
      });
      setMsg({ type: 'success', text: 'Tecnología guardada. Recuerda publicar los cambios para verla en la landing.' });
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

  // Upload image helper for Event
  const handleUploadEventImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEventUploading(true);
    try {
      const url = await api.uploadImage(file);
      setNewEvent(prev => ({ ...prev, image_url: url }));
    } catch (err: any) {
      alert('Error al subir imagen del evento: ' + err.message);
    } finally {
      setEventUploading(false);
      if (eventFileInputRef.current) eventFileInputRef.current.value = '';
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title.trim() || !newEvent.description.trim()) {
      alert('Título y descripción del evento son requeridos');
      return;
    }
    try {
      await api.createEvent(newEvent);
      setNewEvent({
        tag: '',
        title: '',
        description: '',
        image_url: '',
        image_alt: 'Foto del evento',
      });
      setMsg({ type: 'success', text: 'Evento guardado correctamente.' });
      loadData();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleDeleteEvent = async (id: number) => {
    try {
      await api.deleteEvent(id);
      loadData();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleAddCred = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCred.title.trim()) return;
    try {
      await api.createCredential(newCred);
      setNewCred({ title: '', issuer: '', year: '2026', kind: 'certificate' });
      setMsg({ type: 'success', text: 'Certificación guardada.' });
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
      {/* Status banner + mensajes (sticky al hacer scroll) */}
      <div style={{
        position: 'sticky',
        top: '1rem',
        zIndex: 30,
        marginBottom: '2rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
      }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(8px)',
        border: '1px solid #f0dcc8',
        borderRadius: '1.25rem',
        padding: '1.25rem 1.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.25rem',
        boxShadow: '0 8px 24px rgba(42, 36, 55, 0.08)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0, color: '#2a2437', letterSpacing: '-0.02em' }}>
              Portafolio / Landing Page
            </h2>
            {status?.has_unpublished_changes ? (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.2rem 0.65rem',
                borderRadius: '9999px',
                background: '#fdebd8',
                color: '#b8400f',
                border: '1px solid #fed7aa'
              }}>
                <AlertTriangle size={14} /> Cambios sin publicar
              </span>
            ) : (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.2rem 0.65rem',
                borderRadius: '9999px',
                background: '#dcf3ee',
                color: '#0f6b60',
                border: '1px solid #b7e8de'
              }}>
                <CheckCircle2 size={14} /> Todo publicado
              </span>
            )}
          </div>
          <p style={{ color: '#5e566e', fontSize: '0.9rem', margin: 0 }}>
            {status?.has_unpublished_changes 
              ? 'Has realizado cambios en tus tecnologías, eventos o proyectos que no están en producción todavía.'
              : 'El contenido mostrado coincide con la última compilación en GitHub Pages.'}
          </p>
        </div>

        <button
          onClick={handlePublish}
          disabled={publishing}
          style={{
            background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '0.75rem',
            padding: '0.75rem 1.5rem',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: publishing ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 14px rgba(255, 122, 89, 0.35)',
            opacity: publishing ? 0.7 : 1
          }}
        >
          <Send size={18} />
          {publishing ? 'Publicando...' : 'Publicar'}
        </button>
      </div>

      {msg && (
        <div style={{
          padding: '0.85rem 1.15rem',
          borderRadius: '0.75rem',
          fontSize: '0.92rem',
          fontWeight: 700,
          background: msg.type === 'success' ? '#dcf3ee' : '#fee2e2',
          color: msg.type === 'success' ? '#0f6b60' : '#991b1b',
          border: `1px solid ${msg.type === 'success' ? '#b7e8de' : '#f87171'}`,
          boxShadow: '0 6px 18px rgba(42, 36, 55, 0.1)',
        }}>
          {msg.type === 'error' ? `⚠️ ${msg.text}` : msg.text}
        </div>
      )}
      </div>

      {/* Grid de Secciones */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '1.75rem' }}>
        
        {/* Tecnologías con Imagen */}
        <div style={{ background: '#ffffff', border: '1px solid #f0dcc8', borderRadius: '1.25rem', padding: '1.5rem', boxShadow: '0 4px 20px rgba(42, 36, 55, 0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: '#fdebd8', color: '#b8400f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Layers size={18} />
            </div>
            <h3 style={{ margin: 0, color: '#2a2437', fontSize: '1.2rem', fontWeight: 800 }}>
              Tecnologías & Herramientas ({techs.length})
            </h3>
          </div>

          <form onSubmit={handleAddTech} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem', background: '#fffbf7', padding: '1rem', borderRadius: '0.85rem', border: '1px solid #f0dcc8' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#5e566e', fontWeight: 600, marginBottom: '0.3rem' }}>
                Nombre de la tecnología
              </label>
              <input
                type="text"
                required
                placeholder="ej. Docker, Python, React, AWS"
                value={newTech.name}
                onChange={(e) => setNewTech({ ...newTech, name: e.target.value })}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#ffffff', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#5e566e', fontWeight: 600, marginBottom: '0.3rem' }}>
                Imagen / Logo de la tecnología
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {newTech.image_url && (
                  <div style={{ width: '36px', height: '36px', borderRadius: '0.5rem', background: '#ffffff', border: '1px solid #f0dcc8', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <img src={newTech.image_url} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                )}
                <input
                  type="text"
                  required
                  placeholder="URL del icono o sube una imagen"
                  value={newTech.image_url}
                  onChange={(e) => setNewTech({ ...newTech, image_url: e.target.value })}
                  style={{ flex: 1, padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#ffffff', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem' }}
                />
                <input
                  type="file"
                  ref={techFileInputRef}
                  accept="image/*"
                  onChange={handleUploadTechImage}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => techFileInputRef.current?.click()}
                  disabled={techUploading}
                  title="Subir archivo de logo"
                  style={{ background: '#fdebd8', border: '1px solid #fed7aa', color: '#b8400f', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', fontWeight: 700 }}
                >
                  <Upload size={14} />
                  {techUploading ? '...' : 'Subir'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              style={{ background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)', color: '#ffffff', border: 'none', borderRadius: '0.65rem', padding: '0.7rem 1rem', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginTop: '0.25rem', boxShadow: '0 4px 12px rgba(255, 122, 89, 0.3)' }}
            >
              <Plus size={16} /> Agregar Tecnología
            </button>
          </form>

          {/* List of Technologies with Icons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.6rem', maxHeight: '250px', overflowY: 'auto' }}>
            {techs.map(t => (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#fffbf7',
                  border: '1px solid #f0dcc8',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '0.65rem',
                  fontSize: '0.85rem',
                  color: '#2a2437'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                  <img
                    src={t.image_url}
                    alt={t.name}
                    style={{ width: '22px', height: '22px', objectFit: 'contain', flexShrink: 0 }}
                    onError={(e) => { (e.target as any).style.display = 'none'; }}
                  />
                  <span style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {t.name}
                  </span>
                </div>
                <Trash2 size={14} color="#ef4444" style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => handleDeleteTech(t.id)} />
              </div>
            ))}
          </div>
        </div>

        {/* Certificaciones y Cursos */}
        <div style={{ background: '#ffffff', border: '1px solid #f0dcc8', borderRadius: '1.25rem', padding: '1.5rem', boxShadow: '0 4px 20px rgba(42, 36, 55, 0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: '#dcf3ee', color: '#0f6b60', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={18} />
            </div>
            <h3 style={{ margin: 0, color: '#2a2437', fontSize: '1.2rem', fontWeight: 800 }}>
              Certificaciones & Cursos ({creds.length})
            </h3>
          </div>

          <form onSubmit={handleAddCred} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.25rem', background: '#fffbf7', padding: '1rem', borderRadius: '0.85rem', border: '1px solid #f0dcc8' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#5e566e', fontWeight: 600, marginBottom: '0.3rem' }}>
                Título del certificado / curso
              </label>
              <input
                type="text"
                required
                placeholder="ej. AWS Certified Solutions Architect"
                value={newCred.title}
                onChange={(e) => setNewCred({ ...newCred, title: e.target.value })}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#ffffff', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                required
                placeholder="Emisor (ej. Cisco, Coursera)"
                value={newCred.issuer}
                onChange={(e) => setNewCred({ ...newCred, issuer: e.target.value })}
                style={{ flex: 2, padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#ffffff', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem' }}
              />
              <input
                type="text"
                required
                placeholder="Año (2026)"
                value={newCred.year}
                onChange={(e) => setNewCred({ ...newCred, year: e.target.value })}
                style={{ flex: 1, padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#ffffff', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem' }}
              />
            </div>
            <button
              type="submit"
              style={{ background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)', color: '#ffffff', border: 'none', borderRadius: '0.65rem', padding: '0.7rem 1rem', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginTop: '0.25rem', boxShadow: '0 4px 12px rgba(255, 122, 89, 0.3)' }}
            >
              <Plus size={16} /> Agregar Certificación
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '250px', overflowY: 'auto' }}>
            {creds.map(c => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fffbf7', border: '1px solid #f0dcc8', padding: '0.7rem 0.9rem', borderRadius: '0.65rem', fontSize: '0.85rem' }}>
                <div>
                  <div style={{ color: '#2a2437', fontWeight: 700 }}>{c.title}</div>
                  <div style={{ color: '#5e566e', fontSize: '0.78rem' }}>{c.issuer} · {c.year}</div>
                </div>
                <Trash2 size={15} color="#ef4444" style={{ cursor: 'pointer' }} onClick={() => handleDeleteCred(c.id)} />
              </div>
            ))}
          </div>
        </div>

        {/* Sección de Eventos */}
        <div style={{ background: '#ffffff', border: '1px solid #f0dcc8', borderRadius: '1.25rem', padding: '1.5rem', gridColumn: '1 / -1', boxShadow: '0 4px 20px rgba(42, 36, 55, 0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: '#fdebd8', color: '#b8400f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={18} />
            </div>
            <h3 style={{ margin: 0, color: '#2a2437', fontSize: '1.2rem', fontWeight: 800 }}>
              Eventos & Participaciones ({events.length})
            </h3>
          </div>

          {/* Formulario de Evento */}
          <form onSubmit={handleAddEvent} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem', background: '#fffbf7', padding: '1.25rem', borderRadius: '0.85rem', border: '1px solid #f0dcc8' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#5e566e', fontWeight: 600, marginBottom: '0.3rem' }}>
                Etiqueta / Tipo
              </label>
              <input
                type="text"
                required
                placeholder="ej. Hackathon, Conferencia, Taller"
                value={newEvent.tag}
                onChange={(e) => setNewEvent({ ...newEvent, tag: e.target.value })}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#ffffff', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#5e566e', fontWeight: 600, marginBottom: '0.3rem' }}>
                Título del Evento
              </label>
              <input
                type="text"
                required
                placeholder="ej. Primer Lugar en Hackathon Cloud 2026"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#ffffff', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#5e566e', fontWeight: 600, marginBottom: '0.3rem' }}>
                Descripción del evento / logro
              </label>
              <input
                type="text"
                required
                placeholder="Descripción de la participación y tecnología utilizada..."
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#ffffff', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#5e566e', fontWeight: 600, marginBottom: '0.3rem' }}>
                Imagen del Evento
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {newEvent.image_url && (
                  <div style={{ width: '48px', height: '36px', borderRadius: '0.5rem', background: '#ffffff', border: '1px solid #f0dcc8', overflow: 'hidden', flexShrink: 0 }}>
                    <img src={newEvent.image_url} alt="Evento" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
                <input
                  type="text"
                  required
                  placeholder="URL de la imagen o sube una foto"
                  value={newEvent.image_url}
                  onChange={(e) => setNewEvent({ ...newEvent, image_url: e.target.value })}
                  style={{ flex: 1, padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#ffffff', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem' }}
                />
                <input
                  type="file"
                  ref={eventFileInputRef}
                  accept="image/*"
                  onChange={handleUploadEventImage}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => eventFileInputRef.current?.click()}
                  disabled={eventUploading}
                  style={{ background: '#fdebd8', border: '1px solid #fed7aa', color: '#b8400f', padding: '0.65rem 0.95rem', borderRadius: '0.65rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 700 }}
                >
                  <Upload size={14} />
                  {eventUploading ? 'Subiendo...' : 'Subir foto'}
                </button>
                <button
                  type="submit"
                  style={{ background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)', color: '#ffffff', border: 'none', borderRadius: '0.65rem', padding: '0.65rem 1.25rem', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', boxShadow: '0 4px 12px rgba(255, 122, 89, 0.3)' }}
                >
                  <Plus size={16} /> Agregar Evento
                </button>
              </div>
            </div>
          </form>

          {/* Grid de Eventos Existentes */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {events.length === 0 ? (
              <div style={{ color: '#5e566e', fontSize: '0.9rem', padding: '1rem' }}>No hay eventos registrados aún.</div>
            ) : (
              events.map(ev => (
                <div key={ev.id} style={{ background: '#fffbf7', border: '1px solid #f0dcc8', borderRadius: '0.85rem', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  {ev.image_url && (
                    <div style={{ width: '100%', height: '140px', background: '#fdebd8', overflow: 'hidden' }}>
                      <img src={ev.image_url} alt={ev.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  )}
                  <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, background: '#fdebd8', color: '#b8400f', border: '1px solid #fed7aa', padding: '0.15rem 0.55rem', borderRadius: '9999px' }}>
                        {ev.tag}
                      </span>
                      <Trash2 size={15} color="#ef4444" style={{ cursor: 'pointer' }} onClick={() => handleDeleteEvent(ev.id)} />
                    </div>
                    <h4 style={{ margin: '0 0 0.35rem', color: '#2a2437', fontSize: '0.95rem', fontWeight: 700 }}>{ev.title}</h4>
                    <p style={{ margin: 0, color: '#5e566e', fontSize: '0.825rem', lineHeight: 1.4 }}>{ev.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Proyectos Destacados */}
        <div style={{ background: '#ffffff', border: '1px solid #f0dcc8', borderRadius: '1.25rem', padding: '1.5rem', gridColumn: '1 / -1', boxShadow: '0 4px 20px rgba(42, 36, 55, 0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: '#dcf3ee', color: '#0f6b60', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FolderGit2 size={18} />
            </div>
            <h3 style={{ margin: 0, color: '#2a2437', fontSize: '1.2rem', fontWeight: 800 }}>
              Proyectos Destacados ({projects.length})
            </h3>
          </div>

          <form onSubmit={handleAddProject} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr auto', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <input
              type="text"
              required
              placeholder="Nombre del proyecto"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              style={{ padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#fffbf7', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem' }}
            />
            <input
              type="text"
              required
              placeholder="Descripción corta"
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              style={{ padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#fffbf7', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem' }}
            />
            <input
              type="text"
              placeholder="Tech (separadas por coma)"
              value={newProject.tech}
              onChange={(e) => setNewProject({ ...newProject, tech: e.target.value })}
              style={{ padding: '0.65rem 0.85rem', borderRadius: '0.65rem', background: '#fffbf7', border: '1px solid #f0dcc8', color: '#2a2437', fontSize: '0.85rem' }}
            />
            <button
              type="submit"
              style={{ background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)', color: '#ffffff', border: 'none', borderRadius: '0.65rem', padding: '0.65rem 1.25rem', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(255, 122, 89, 0.3)' }}
            >
              Agregar Proyecto
            </button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.85rem' }}>
            {projects.map(p => (
              <div key={p.id} style={{ background: '#fffbf7', border: '1px solid #f0dcc8', borderRadius: '0.85rem', padding: '1rem', position: 'relative' }}>
                <Trash2
                  size={15}
                  color="#ef4444"
                  style={{ position: 'absolute', top: '1rem', right: '1rem', cursor: 'pointer' }}
                  onClick={() => handleDeleteProject(p.id)}
                />
                <h4 style={{ margin: '0 0 0.35rem', color: '#2a2437', fontSize: '0.95rem', fontWeight: 700 }}>{p.title}</h4>
                <p style={{ margin: '0 0 0.65rem', color: '#5e566e', fontSize: '0.85rem', lineHeight: 1.4 }}>{p.description}</p>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {p.tech?.map(t => (
                    <span key={t} style={{ fontSize: '0.75rem', background: '#fdebd8', border: '1px solid #fed7aa', padding: '0.15rem 0.5rem', borderRadius: '9999px', color: '#b8400f', fontWeight: 600 }}>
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
