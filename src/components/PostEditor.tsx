import React, { useState, useEffect, useRef } from 'react';
import { api, type Post, type TaxonomyItem } from '../api';
import {
  Bold,
  Italic,
  Heading2,
  Link as LinkIcon,
  Code,
  List,
  Image as ImageIcon,
  Upload,
  X,
  Eye,
  Columns,
  Edit3,
  Plus,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  LayoutTemplate,
  ChevronDown
} from 'lucide-react';
import { marked } from 'marked';

/**
 * Catálogo de plantillas HTML/CSS con formas y layouts que no se pueden
 * generar con la barra Markdown estándar. Se renderizan tanto en la vista
 * previa del editor (.markdown-preview-body) como en el blog público (.prose).
 */
interface PostTemplate {
  id: string;
  name: string;
  description: string;
  badge: string;
  snippet: string;
}

const POST_TEMPLATES: PostTemplate[] = [
  {
    id: 'hero',
    name: 'Hero / Portada destacada',
    description: 'Banner oscuro redondeado con insignia, título grande y botón.',
    badge: 'Portada',
    snippet: `<div class="tpl-hero">
  <span class="tpl-hero-badge">Guía destacada</span>
  <h2>Título impactante de la sección</h2>
  <p>Resumen breve o propuesta de valor para atrapar al lector desde el primer vistazo.</p>
  <a class="tpl-hero-cta" href="#inicio">Explorar contenido →</a>
</div>`,
  },
  {
    id: 'two-col',
    name: 'Dos columnas (Comparativa)',
    description: 'Tarjetas lado a lado ideales para pros/contras o dos conceptos.',
    badge: '2 Col',
    snippet: `<div class="tpl-two-col">
  <div class="tpl-col-card">
    <h3>Ventajas / Opción A</h3>
    <p>Describe aquí el primer bloque, sus puntos fuertes o características clave.</p>
  </div>
  <div class="tpl-col-card tpl-col-card--accent">
    <h3>Consideraciones / Opción B</h3>
    <p>Describe aquí el segundo bloque para contrastar o complementar la idea.</p>
  </div>
</div>`,
  },
  {
    id: 'stats',
    name: 'Tarjetas de métricas (KPIs)',
    description: '3 tarjetas con cifras grandes para destacar resultados o datos.',
    badge: 'KPIs',
    snippet: `<div class="tpl-stats">
  <div class="tpl-stat-card">
    <span class="tpl-stat-value">+140%</span>
    <span class="tpl-stat-label">Rendimiento</span>
  </div>
  <div class="tpl-stat-card">
    <span class="tpl-stat-value">3.2x</span>
    <span class="tpl-stat-label">Velocidad de carga</span>
  </div>
  <div class="tpl-stat-card">
    <span class="tpl-stat-value">99.9%</span>
    <span class="tpl-stat-label">Disponibilidad</span>
  </div>
</div>`,
  },
  {
    id: 'callout',
    name: 'Aviso / Callout destacado',
    description: 'Caja redondeada con borde lateral e icono para notas o tips.',
    badge: 'Aviso',
    snippet: `<div class="tpl-callout">
  <div class="tpl-callout-title">💡 Consejo clave</div>
  <p>Escribe aquí una recomendación importante, advertencia o dato que no deba pasar desapercibido.</p>
</div>`,
  },
  {
    id: 'timeline',
    name: 'Pasos / Línea de tiempo',
    description: 'Secuencia vertical numerada para tutoriales o procesos.',
    badge: 'Pasos',
    snippet: `<div class="tpl-timeline">
  <div class="tpl-step">
    <span class="tpl-step-num">1</span>
    <div class="tpl-step-body">
      <h4>Primer paso del proceso</h4>
      <p>Explica qué debe hacer el lector en esta etapa inicial.</p>
    </div>
  </div>
  <div class="tpl-step">
    <span class="tpl-step-num">2</span>
    <div class="tpl-step-body">
      <h4>Segundo paso</h4>
      <p>Detalla la configuración o acción intermedia necesaria.</p>
    </div>
  </div>
  <div class="tpl-step">
    <span class="tpl-step-num">3</span>
    <div class="tpl-step-body">
      <h4>Resultado final</h4>
      <p>Cierra con la verificación o beneficio obtenido al completar los pasos.</p>
    </div>
  </div>
</div>`,
  },
  {
    id: 'quote',
    name: 'Cita editorial (Pull Quote)',
    description: 'Tarjeta estilizada con comillas grandes y autor.',
    badge: 'Cita',
    snippet: `<div class="tpl-quote-card">
  <span class="tpl-quote-mark">“</span>
  <p class="tpl-quote-text">Los buenos datos no solo responden preguntas: cambian la forma en que tomamos decisiones todos los días.</p>
  <div class="tpl-quote-author">— Equipo AnData</div>
</div>`,
  },
  {
    id: 'media-split',
    name: 'Imagen + Texto (Split)',
    description: 'Tarjeta dividida con imagen a la izquierda y texto a la derecha.',
    badge: 'Media',
    snippet: `<div class="tpl-media-split">
  <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80" alt="Visualización de datos" />
  <div class="tpl-media-content">
    <span class="tpl-media-tag">Caso práctico</span>
    <h3>Título del bloque visual</h3>
    <p>Combina una captura o fotografía con una explicación clara y estructurada sin romper el flujo del artículo.</p>
  </div>
</div>`,
  },
  {
    id: 'cta',
    name: 'Tarjeta CTA / Cierre',
    description: 'Bloque de llamado a la acción con degradado cálido y botón.',
    badge: 'CTA',
    snippet: `<div class="tpl-cta-box">
  <div class="tpl-cta-copy">
    <h3>¿Listo para llevar esto a producción?</h3>
    <p>Descarga la guía completa o explora más recursos en nuestro portafolio.</p>
  </div>
  <a class="tpl-cta-btn" href="https://ejemplo.com">Ver más →</a>
</div>`,
  },
];

interface Props {
  initialPost?: Partial<Post> | null;
  onClose: () => void;
  onSaveSuccess: () => void;
}

export const PostEditor: React.FC<Props> = ({ initialPost, onClose, onSaveSuccess }) => {
  const [title, setTitle] = useState(initialPost?.title || '');
  const [slug, setSlug] = useState(initialPost?.slug || '');
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || '');
  const [bodyMd, setBodyMd] = useState(initialPost?.body_md || '');
  const [coverUrl, setCoverUrl] = useState(initialPost?.cover_url || initialPost?.cover || '');
  const [status] = useState<'draft' | 'published' | 'archived'>(initialPost?.status || 'draft');

  // Categories & Tags
  const [allCategories, setAllCategories] = useState<TaxonomyItem[]>([]);
  const [allTags, setAllTags] = useState<TaxonomyItem[]>([]);
  const [selectedCatIds, setSelectedCatIds] = useState<number[]>(
    initialPost?.categories?.map((c) => c.id) || initialPost?.category_ids || []
  );
  const [selectedTagNames, setSelectedTagNames] = useState<string[]>(
    initialPost?.tags?.map((t) => t.name) || []
  );

  // New category / tag input state
  const [newCatName, setNewCatName] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [isAddingCat, setIsAddingCat] = useState(false);

  // UI state
  const [viewMode, setViewMode] = useState<'split' | 'editor' | 'preview'>('split');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [modalImageUrl, setModalImageUrl] = useState('');
  const [modalImageAlt, setModalImageAlt] = useState('');
  const [templateMenuOpen, setTemplateMenuOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inlineFileInputRef = useRef<HTMLInputElement>(null);
  const templateMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!templateMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (templateMenuRef.current && !templateMenuRef.current.contains(e.target as Node)) {
        setTemplateMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [templateMenuOpen]);

  // Auto-generate slug from title if new post
  useEffect(() => {
    if (!initialPost?.id && title) {
      const generated = title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(generated);
    }
  }, [title, initialPost]);

  // Load categories and tags
  useEffect(() => {
    const loadTaxonomies = async () => {
      try {
        const [cats, tags] = await Promise.all([api.getCategories(), api.getTags()]);
        setAllCategories(cats || []);
        setAllTags(tags || []);
      } catch (err: any) {
        console.error('Error loading taxonomies:', err);
      }
    };
    loadTaxonomies();
  }, []);

  // Format markdown helper
  const insertFormatting = (prefix: string, suffix: string = '', placeholder: string = 'texto') => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = textarea.value;
    const selected = current.substring(start, end) || placeholder;
    const replacement = `${prefix}${selected}${suffix}`;
    const nextValue = current.substring(0, start) + replacement + current.substring(end);
    setBodyMd(nextValue);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 10);
  };

  // Insert structural HTML/CSS template at cursor (or append if in preview-only mode)
  const insertTemplate = (snippet: string) => {
    const cleanSnippet = snippet.trim();
    const textarea = textareaRef.current;
    if (!textarea) {
      const nextValue = bodyMd.trim() ? `${bodyMd.trimEnd()}\n\n${cleanSnippet}\n\n` : `${cleanSnippet}\n\n`;
      setBodyMd(nextValue);
      setTemplateMenuOpen(false);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = textarea.value;
    const prefix = start > 0 && !current.substring(0, start).endsWith('\n\n') ? '\n\n' : '';
    const suffix = '\n\n';
    const insertion = `${prefix}${cleanSnippet}${suffix}`;
    const nextValue = current.substring(0, start) + insertion + current.substring(end);
    setBodyMd(nextValue);
    setTemplateMenuOpen(false);

    setTimeout(() => {
      textarea.focus();
      const caret = start + insertion.length;
      textarea.setSelectionRange(caret, caret);
    }, 10);
  };

  // Handle Cover File Upload
  const handleCoverFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError(null);
    try {
      const uploadedUrl = await api.uploadImage(file);
      setCoverUrl(uploadedUrl);
    } catch (err: any) {
      setError(err.message || 'Error al subir la imagen');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Handle Markdown Inline Image Upload
  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const uploadedUrl = await api.uploadImage(file);
      const imageMd = `\n![${file.name.replace(/\.[^/.]+$/, '')}](${uploadedUrl})\n`;
      insertFormatting('', '', imageMd);
      setImageModalOpen(false);
    } catch (err: any) {
      alert('Error al subir imagen: ' + err.message);
    } finally {
      setUploadingImage(false);
      if (inlineFileInputRef.current) inlineFileInputRef.current.value = '';
    }
  };

  // Quick category creation
  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return;
    try {
      const cat = await api.createCategory({ name: newCatName.trim() });
      setAllCategories([...allCategories, cat]);
      setSelectedCatIds([...selectedCatIds, cat.id]);
      setNewCatName('');
      setIsAddingCat(false);
    } catch (err: any) {
      alert('Error al crear categoría: ' + err.message);
    }
  };

  // Add tag
  const handleAddTag = async () => {
    const val = newTagInput.trim().toLowerCase();
    if (!val) return;
    if (!selectedTagNames.includes(val)) {
      setSelectedTagNames([...selectedTagNames, val]);
      // Also register in backend if not exists
      try {
        await api.createTag({ name: val });
      } catch {}
    }
    setNewTagInput('');
  };

  // Save Post
  const handleSave = async (publishImmediate = false) => {
    if (!title.trim()) {
      setError('El título de la entrada es obligatorio.');
      return;
    }
    if (!bodyMd.trim()) {
      setError('El contenido Markdown es obligatorio.');
      return;
    }

    setSaving(true);
    setError(null);

    // Resolve tag IDs
    const resolvedTagIds: number[] = [];
    for (const tagName of selectedTagNames) {
      const existing = allTags.find((t) => t.name.toLowerCase() === tagName.toLowerCase());
      if (existing) {
        resolvedTagIds.push(existing.id);
      } else {
        try {
          const created = await api.createTag({ name: tagName });
          resolvedTagIds.push(created.id);
        } catch {}
      }
    }

    const payload: Partial<Post> = {
      title: title.trim(),
      slug: slug.trim() || undefined,
      excerpt: excerpt.trim(),
      body_md: bodyMd,
      cover_url: coverUrl.trim() || null,
      category_ids: selectedCatIds,
      tag_ids: resolvedTagIds,
    };

    try {
      let savedPostId: number;
      if (initialPost?.id) {
        await api.updatePost(initialPost.id, payload);
        savedPostId = initialPost.id;
      } else {
        const created = await api.createPost(payload);
        savedPostId = created.id;
      }

      if (publishImmediate) {
        await api.publishPost(savedPostId);
      }

      onSaveSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error al guardar la entrada.');
    } finally {
      setSaving(false);
    }
  };

  // Render markdown to HTML for live preview
  const getRenderedHtml = () => {
    try {
      return marked.parse(bodyMd || '*Sin contenido todavía...*') as string;
    } catch {
      return '<p>Error al renderizar Markdown.</p>';
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#fff7ed',
        color: '#2a2437',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Top Bar matching Figma 04 Header */}
      <header
        style={{
          height: '64px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1.75rem',
          background: '#2a2437',
          color: '#ffffff',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#c4bccc',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.4rem 0.6rem',
              borderRadius: '0.4rem',
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div style={{ fontSize: '0.95rem', color: '#c4bccc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>Entradas</span>
            <span>/</span>
            <span style={{ color: '#fff', fontWeight: 700 }}>
              {initialPost?.id ? 'Editar entrada' : 'Nueva entrada'}
            </span>
          </div>
          <span
            style={{
              padding: '0.2rem 0.65rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              marginLeft: '0.5rem',
              background:
                status === 'published'
                  ? '#dcf3ee'
                  : status === 'archived'
                  ? '#f1f0f4'
                  : '#fdebd8',
              color:
                status === 'published'
                  ? '#0f6b60'
                  : status === 'archived'
                  ? '#5e566e'
                  : '#b8400f',
            }}
          >
            {status === 'published' ? 'Publicado' : status === 'archived' ? 'Archivado' : 'Borrador'}
          </span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* View Mode Switcher */}
          <div
            style={{
              display: 'flex',
              background: 'rgba(255, 255, 255, 0.08)',
              borderRadius: '0.6rem',
              padding: '0.2rem',
              gap: '0.2rem',
            }}
          >
            <button
              onClick={() => setViewMode('editor')}
              title="Solo Editor"
              style={{
                background: viewMode === 'editor' ? '#ff7a59' : 'transparent',
                color: viewMode === 'editor' ? '#2a2437' : '#c4bccc',
                fontWeight: viewMode === 'editor' ? 700 : 500,
                border: 'none',
                padding: '0.4rem 0.65rem',
                borderRadius: '0.45rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.8rem',
              }}
            >
              <Edit3 size={15} /> Editor
            </button>
            <button
              onClick={() => setViewMode('split')}
              title="Vista Dividida"
              style={{
                background: viewMode === 'split' ? '#ff7a59' : 'transparent',
                color: viewMode === 'split' ? '#2a2437' : '#c4bccc',
                fontWeight: viewMode === 'split' ? 700 : 500,
                border: 'none',
                padding: '0.4rem 0.65rem',
                borderRadius: '0.45rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.8rem',
              }}
            >
              <Columns size={15} /> Dividido
            </button>
            <button
              onClick={() => setViewMode('preview')}
              title="Solo Vista Previa"
              style={{
                background: viewMode === 'preview' ? '#ff7a59' : 'transparent',
                color: viewMode === 'preview' ? '#2a2437' : '#c4bccc',
                fontWeight: viewMode === 'preview' ? 700 : 500,
                border: 'none',
                padding: '0.4rem 0.65rem',
                borderRadius: '0.45rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.8rem',
              }}
            >
              <Eye size={15} /> Vista Previa
            </button>
          </div>

          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '0.65rem',
              padding: '0.55rem 1.15rem',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: saving ? 'not-allowed' : 'pointer',
            }}
          >
            {saving ? 'Guardando...' : 'Guardar borrador'}
          </button>

          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            style={{
              background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0.65rem',
              padding: '0.55rem 1.35rem',
              fontSize: '0.875rem',
              fontWeight: 700,
              cursor: saving ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              boxShadow: '0 4px 12px rgba(255, 122, 89, 0.35)',
            }}
          >
            <Sparkles size={16} /> Publicar entrada
          </button>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#c4bccc',
              cursor: 'pointer',
              padding: '0.4rem',
            }}
          >
            <X size={20} />
          </button>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div
          style={{
            background: '#fdebd8',
            borderBottom: '1px solid #fed7aa',
            color: '#b8400f',
            padding: '0.6rem 1.75rem',
            fontSize: '0.875rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Main Container: Editor Column + Right Sidebar */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left / Center: Form & Markdown Editor */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: '1.75rem',
            overflowY: 'auto',
            borderRight: '1px solid #f0dcc8',
            background: '#fff7ed',
          }}
        >
          {/* Título */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#5e566e', marginBottom: '0.4rem' }}>
              Título de la entrada *
            </label>
            <input
              type="text"
              required
              placeholder="p. ej. Cómo desplegar una API en AWS con Docker"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                width: '100%',
                padding: '0.85rem 1rem',
                borderRadius: '0.75rem',
                background: '#ffffff',
                border: '1px solid #f0dcc8',
                color: '#2a2437',
                fontSize: '1.25rem',
                fontWeight: 700,
                outline: 'none',
                boxSizing: 'border-box',
                boxShadow: '0 2px 8px rgba(42, 36, 55, 0.04)',
              }}
            />
          </div>

          {/* Slug & Extracto */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: '#5e566e', marginBottom: '0.4rem' }}>
                Slug (identificador URL)
              </label>
              <input
                type="text"
                placeholder="como-desplegar-api-aws"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '0.75rem',
                  background: '#ffffff',
                  border: '1px solid #f0dcc8',
                  color: '#2a2437',
                  fontFamily: 'monospace',
                  fontSize: '0.9rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <span style={{ fontSize: '0.75rem', color: '#8a8296', marginTop: '0.25rem', display: 'block' }}>
                Solo minúsculas, números y guiones.
              </span>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#5e566e' }}>
                  Extracto / Resumen corto
                </label>
                <span style={{ fontSize: '0.75rem', color: excerpt.length > 500 ? '#ef4444' : '#8a8296' }}>
                  {excerpt.length}/500
                </span>
              </div>
              <textarea
                rows={2}
                maxLength={500}
                placeholder="Breve resumen que se mostrará en las tarjetas de previsualización..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '0.75rem',
                  background: '#ffffff',
                  border: '1px solid #f0dcc8',
                  color: '#2a2437',
                  fontSize: '0.875rem',
                  outline: 'none',
                  resize: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Markdown Editor Container with Toolbar & Live Split Preview */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              background: '#ffffff',
              border: '1px solid #f0dcc8',
              borderRadius: '1rem',
              overflow: 'hidden',
              minHeight: '450px',
              boxShadow: '0 8px 24px rgba(42, 36, 55, 0.06)',
            }}
          >
            {/* Toolbar matching Figma Screen 04 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.55rem 0.85rem',
                borderBottom: '1px solid #f0dcc8',
                background: '#fdebd8',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                onClick={() => insertFormatting('**', '**', 'negrita')}
                title="Negrita (B)"
                style={toolBtnStyle}
              >
                <Bold size={16} />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('*', '*', 'cursiva')}
                title="Cursiva (I)"
                style={toolBtnStyle}
              >
                <Italic size={16} />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('## ', '', 'Título de sección')}
                title="Encabezado (H2)"
                style={toolBtnStyle}
              >
                <Heading2 size={16} />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('[', '](https://ejemplo.com)', 'enlace')}
                title="Enlace"
                style={toolBtnStyle}
              >
                <LinkIcon size={16} />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('```ts\n', '\n```', '// Código aquí')}
                title="Bloque de código"
                style={toolBtnStyle}
              >
                <Code size={16} />
              </button>
              <button
                type="button"
                onClick={() => insertFormatting('- ', '', 'Elemento de lista')}
                title="Lista con viñetas"
                style={toolBtnStyle}
              >
                <List size={16} />
              </button>

              <div style={{ width: '1px', height: '18px', background: '#e2c8af', margin: '0 0.35rem' }} />

              {/* Insert / Upload Image */}
              <button
                type="button"
                onClick={() => setImageModalOpen(true)}
                title="Insertar o Subir Imagen"
                style={{ ...toolBtnStyle, color: '#0f6b60', background: '#dcf3ee', padding: '0.35rem 0.65rem', fontWeight: 600 }}
              >
                <ImageIcon size={16} />
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Imagen</span>
              </button>

              <input
                type="file"
                ref={inlineFileInputRef}
                accept="image/*"
                onChange={handleInlineImageUpload}
                style={{ display: 'none' }}
              />

              <div style={{ width: '1px', height: '18px', background: '#e2c8af', margin: '0 0.35rem' }} />

              {/* Templates Dropdown (Custom shapes & layouts) */}
              <div ref={templateMenuRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setTemplateMenuOpen((prev) => !prev)}
                  title="Insertar plantilla con forma o diseño especial"
                  style={{
                    ...toolBtnStyle,
                    color: templateMenuOpen ? '#fff7ed' : '#b8400f',
                    background: templateMenuOpen ? '#ff7a59' : '#ffffff',
                    border: '1px solid #f4c6a8',
                    padding: '0.35rem 0.7rem',
                    fontWeight: 700,
                  }}
                >
                  <LayoutTemplate size={16} />
                  <span style={{ fontSize: '0.8rem' }}>Plantillas</span>
                  <ChevronDown size={14} />
                </button>

                {templateMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 0.45rem)',
                      left: 0,
                      width: '320px',
                      maxHeight: '330px',
                      overflowY: 'auto',
                      background: '#fff7ed',
                      border: '1px solid #f0dcc8',
                      borderRadius: '0.75rem',
                      boxShadow: '0 16px 40px rgba(42, 36, 55, 0.35)',
                      padding: '0.5rem',
                      zIndex: 50,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <div
                      style={{
                        padding: '0.35rem 0.6rem 0.45rem',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: '#8a8296',
                        borderBottom: '1px solid #f0dcc8',
                        marginBottom: '0.2rem',
                      }}
                    >
                      Bloques y formas especiales
                    </div>

                    {POST_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => insertTemplate(tpl.snippet)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          background: '#ffffff',
                          border: '1px solid #f0dcc8',
                          borderRadius: '0.55rem',
                          padding: '0.55rem 0.7rem',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.2rem',
                          transition: 'border-color 0.15s ease, background 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = '#ff7a59';
                          e.currentTarget.style.background = '#fdebd8';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '#f0dcc8';
                          e.currentTarget.style.background = '#ffffff';
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                          <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#2a2437' }}>
                            {tpl.name}
                          </span>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              padding: '0.12rem 0.45rem',
                              borderRadius: '9999px',
                              background: '#fdebd8',
                              color: '#b8400f',
                              border: '1px solid #f0dcc8',
                              flexShrink: 0,
                            }}
                          >
                            {tpl.badge}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#5e566e', lineHeight: 1.35 }}>
                          {tpl.description}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#8a8296', fontWeight: 600 }}>
                Markdown · Vista previa en vivo
              </div>
            </div>

            {/* Split View Content Area */}
            <div style={{ display: 'flex', flex: 1, minHeight: '380px' }}>
              {/* Left Pane: Raw Markdown Editor */}
              {(viewMode === 'split' || viewMode === 'editor') && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <textarea
                    ref={textareaRef}
                    required
                    placeholder={`# Título del artículo\n\nEscribe aquí tu contenido en Markdown...\n\n## Subtítulo\nPuedes agregar listas, bloques de código, imágenes y citas.\n\n\`\`\`bash\ndocker compose up -d\n\`\`\``}
                    value={bodyMd}
                    onChange={(e) => setBodyMd(e.target.value)}
                    style={{
                      flex: 1,
                      width: '100%',
                      padding: '1.25rem',
                      background: '#2a2437',
                      border: 'none',
                      color: '#fff7ed',
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                      fontSize: '0.925rem',
                      lineHeight: '1.7',
                      outline: 'none',
                      resize: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              )}

              {/* Divider in Split Mode */}
              {viewMode === 'split' && (
                <div style={{ width: '1px', background: '#f0dcc8' }} />
              )}

              {/* Right Pane: Live HTML Preview */}
              {(viewMode === 'split' || viewMode === 'preview') && (
                <div
                  style={{
                    flex: 1,
                    padding: '1.25rem 1.75rem',
                    background: '#fffdf9',
                    overflowY: 'auto',
                    borderLeft: viewMode === 'preview' ? 'none' : '1px solid #f0dcc8',
                  }}
                >
                  <div
                    className="markdown-preview-body"
                    dangerouslySetInnerHTML={{ __html: getRenderedHtml() }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Tarjeta Portada, Categorías, Etiquetas (Figma 04 Lateral) */}
        <aside
          style={{
            width: '340px',
            background: '#fdf2e6',
            padding: '1.5rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
            flexShrink: 0,
          }}
        >
          {/* Tarjeta Portada */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #f0dcc8',
              borderRadius: '1rem',
              padding: '1.25rem',
              boxShadow: '0 4px 14px rgba(42, 36, 55, 0.04)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#2a2437' }}>
                Imagen de Portada
              </h4>
              {coverUrl && (
                <button
                  type="button"
                  onClick={() => setCoverUrl('')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ef4444',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Quitar
                </button>
              )}
            </div>

            {/* Preview Box (16:9 ratio) */}
            <div
              style={{
                width: '100%',
                height: '145px',
                borderRadius: '0.75rem',
                background: '#fff7ed',
                border: '1px dashed #e2c8af',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                position: 'relative',
                marginBottom: '0.85rem',
              }}
            >
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt="Portada"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#8a8296' }}>
                  <ImageIcon size={32} style={{ margin: '0 auto 0.4rem', opacity: 0.6 }} />
                  <div style={{ fontSize: '0.75rem' }}>Portada 16:9</div>
                </div>
              )}
            </div>

            {/* Subir archivo de imagen button */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleCoverFileUpload}
              style={{ display: 'none' }}
            />

            <button
              type="button"
              disabled={uploadingImage}
              onClick={() => fileInputRef.current?.click()}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '0.6rem',
                borderRadius: '0.65rem',
                background: '#fdebd8',
                color: '#b8400f',
                border: '1px solid #f4c6a8',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: uploadingImage ? 'not-allowed' : 'pointer',
                marginBottom: '0.65rem',
              }}
            >
              <Upload size={16} />
              {uploadingImage ? 'Subiendo imagen...' : 'Subir archivo de portada'}
            </button>

            {/* Cover URL Text Field */}
            <div>
              <input
                type="text"
                placeholder="O pega una URL: https://..."
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem 0.75rem',
                  borderRadius: '0.55rem',
                  background: '#fff7ed',
                  border: '1px solid #f0dcc8',
                  color: '#2a2437',
                  fontSize: '0.8rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Tarjeta Categorías */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #f0dcc8',
              borderRadius: '1rem',
              padding: '1.25rem',
              boxShadow: '0 4px 14px rgba(42, 36, 55, 0.04)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#2a2437' }}>
                Categorías
              </h4>
              <button
                type="button"
                onClick={() => setIsAddingCat(!isAddingCat)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ff7a59',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.2rem',
                }}
              >
                <Plus size={14} /> Nueva
              </button>
            </div>

            {isAddingCat && (
              <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.75rem' }}>
                <input
                  type="text"
                  placeholder="Nombre categoría"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.4rem 0.6rem',
                    borderRadius: '0.45rem',
                    background: '#fff7ed',
                    border: '1px solid #f0dcc8',
                    color: '#2a2437',
                    fontSize: '0.8rem',
                    outline: 'none',
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCreateCategory();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  style={{
                    background: '#ff7a59',
                    color: '#2a2437',
                    fontWeight: 700,
                    border: 'none',
                    borderRadius: '0.45rem',
                    padding: '0.4rem 0.7rem',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                  }}
                >
                  OK
                </button>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto' }}>
              {allCategories.length === 0 ? (
                <div style={{ fontSize: '0.8rem', color: '#8a8296' }}>No hay categorías aún. Crea una.</div>
              ) : (
                allCategories.map((c) => {
                  const isChecked = selectedCatIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.85rem',
                        fontWeight: isChecked ? 700 : 500,
                        color: isChecked ? '#2a2437' : '#5e566e',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          if (isChecked) {
                            setSelectedCatIds(selectedCatIds.filter((id) => id !== c.id));
                          } else {
                            setSelectedCatIds([...selectedCatIds, c.id]);
                          }
                        }}
                        style={{ accentColor: '#ff7a59', width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <span>{c.name}</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          {/* Tarjeta Etiquetas (Tags) */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #f0dcc8',
              borderRadius: '1rem',
              padding: '1.25rem',
              boxShadow: '0 4px 14px rgba(42, 36, 55, 0.04)',
            }}
          >
            <h4 style={{ margin: '0 0 0.85rem', fontSize: '0.95rem', fontWeight: 700, color: '#2a2437' }}>
              Etiquetas
            </h4>

            {/* Tag Chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
              {selectedTagNames.map((tag) => (
                <span
                  key={tag}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    background: '#fdebd8',
                    color: '#b8400f',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    border: '1px solid #f4c6a8',
                  }}
                >
                  #{tag}
                  <X
                    size={13}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedTagNames(selectedTagNames.filter((t) => t !== tag))}
                  />
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input
                type="text"
                placeholder="Nueva etiqueta (presiona Enter)"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                style={{
                  flex: 1,
                  padding: '0.5rem 0.75rem',
                  borderRadius: '0.55rem',
                  background: '#fff7ed',
                  border: '1px solid #f0dcc8',
                  color: '#2a2437',
                  fontSize: '0.8rem',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={handleAddTag}
                style={{
                  background: '#2a2437',
                  color: '#fff7ed',
                  border: 'none',
                  borderRadius: '0.55rem',
                  padding: '0.5rem 0.8rem',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                +
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Insert Image Modal for Markdown */}
      {imageModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(42, 36, 55, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1100,
            padding: '1.5rem',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #f0dcc8',
              borderRadius: '1rem',
              width: '100%',
              maxWidth: '480px',
              padding: '1.5rem',
              boxShadow: '0 25px 50px rgba(42, 36, 55, 0.25)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: '#2a2437', fontSize: '1.15rem', fontWeight: 700 }}>
                Insertar imagen en el texto
              </h3>
              <button
                onClick={() => setImageModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#8a8296', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <button
                type="button"
                onClick={() => inlineFileInputRef.current?.click()}
                disabled={uploadingImage}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '0.65rem',
                  background: '#fdebd8',
                  border: '1px dashed #ff7a59',
                  color: '#b8400f',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  marginBottom: '1rem',
                }}
              >
                <Upload size={18} />
                {uploadingImage ? 'Subiendo imagen...' : 'Subir archivo desde mi PC'}
              </button>

              <div style={{ textAlign: 'center', color: '#8a8296', fontSize: '0.8rem', marginBottom: '1rem' }}>
                — o introduce una URL directa —
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5e566e', marginBottom: '0.3rem' }}>
                  URL de la imagen
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={modalImageUrl}
                  onChange={(e) => setModalImageUrl(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '0.55rem',
                    background: '#fff7ed',
                    border: '1px solid #f0dcc8',
                    color: '#2a2437',
                    fontSize: '0.85rem',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5e566e', marginBottom: '0.3rem' }}>
                  Texto alternativo (Alt text)
                </label>
                <input
                  type="text"
                  placeholder="Descripción de la imagen"
                  value={modalImageAlt}
                  onChange={(e) => setModalImageAlt(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '0.55rem',
                    background: '#fff7ed',
                    border: '1px solid #f0dcc8',
                    color: '#2a2437',
                    fontSize: '0.85rem',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: '0.55rem',
                  background: '#fdebd8',
                  color: '#5e566e',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!modalImageUrl.trim()}
                onClick={() => {
                  if (modalImageUrl.trim()) {
                    const tag = `\n![${modalImageAlt.trim() || 'imagen'}](${modalImageUrl.trim()})\n`;
                    insertFormatting('', '', tag);
                    setModalImageUrl('');
                    setModalImageAlt('');
                    setImageModalOpen(false);
                  }
                }}
                style={{
                  padding: '0.55rem 1.25rem',
                  borderRadius: '0.55rem',
                  background: '#ff7a59',
                  color: '#2a2437',
                  border: 'none',
                  fontWeight: 700,
                  cursor: modalImageUrl.trim() ? 'pointer' : 'not-allowed',
                  opacity: modalImageUrl.trim() ? 1 : 0.5,
                  fontSize: '0.85rem',
                }}
              >
                Insertar en texto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const toolBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#5e566e',
  padding: '0.35rem 0.5rem',
  borderRadius: '0.45rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.3rem',
};
