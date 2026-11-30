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
  AlertCircle
} from 'lucide-react';
import { marked } from 'marked';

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

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inlineFileInputRef = useRef<HTMLInputElement>(null);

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
        background: '#090d16',
        color: '#f8fafc',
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
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1.75rem',
          background: '#0d121f',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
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
          <div style={{ fontSize: '0.95rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>Entradas</span>
            <span>/</span>
            <span style={{ color: '#fff', fontWeight: 600 }}>
              {initialPost?.id ? 'Editar entrada' : 'Nueva entrada'}
            </span>
          </div>
          <span
            style={{
              padding: '0.2rem 0.6rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              marginLeft: '0.5rem',
              background:
                status === 'published'
                  ? 'rgba(16, 185, 129, 0.15)'
                  : status === 'archived'
                  ? 'rgba(100, 116, 139, 0.2)'
                  : 'rgba(245, 158, 11, 0.15)',
              color:
                status === 'published'
                  ? '#34d399'
                  : status === 'archived'
                  ? '#94a3b8'
                  : '#fbbf24',
              border: `1px solid ${
                status === 'published'
                  ? 'rgba(16, 185, 129, 0.3)'
                  : status === 'archived'
                  ? 'rgba(100, 116, 139, 0.3)'
                  : 'rgba(245, 158, 11, 0.3)'
              }`,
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
              background: '#1e293b',
              borderRadius: '0.5rem',
              padding: '0.2rem',
              gap: '0.2rem',
            }}
          >
            <button
              onClick={() => setViewMode('editor')}
              title="Solo Editor"
              style={{
                background: viewMode === 'editor' ? '#334155' : 'transparent',
                color: viewMode === 'editor' ? '#fff' : '#94a3b8',
                border: 'none',
                padding: '0.4rem 0.6rem',
                borderRadius: '0.35rem',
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
                background: viewMode === 'split' ? '#334155' : 'transparent',
                color: viewMode === 'split' ? '#fff' : '#94a3b8',
                border: 'none',
                padding: '0.4rem 0.6rem',
                borderRadius: '0.35rem',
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
                background: viewMode === 'preview' ? '#334155' : 'transparent',
                color: viewMode === 'preview' ? '#fff' : '#94a3b8',
                border: 'none',
                padding: '0.4rem 0.6rem',
                borderRadius: '0.35rem',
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
              background: '#1e293b',
              color: '#cbd5e1',
              border: '1px solid #334155',
              borderRadius: '0.5rem',
              padding: '0.55rem 1.1rem',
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
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.55rem 1.25rem',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: saving ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
            }}
          >
            <Sparkles size={16} /> Publicar entrada
          </button>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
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
            background: 'rgba(239, 68, 68, 0.15)',
            borderBottom: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#fca5a5',
            padding: '0.6rem 1.75rem',
            fontSize: '0.875rem',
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
            borderRight: '1px solid #1e293b',
          }}
        >
          {/* Título */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.4rem' }}>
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
                borderRadius: '0.5rem',
                background: '#0d121f',
                border: '1px solid #334155',
                color: '#fff',
                fontSize: '1.25rem',
                fontWeight: 700,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Slug & Extracto */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.4rem' }}>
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
                  borderRadius: '0.5rem',
                  background: '#0d121f',
                  border: '1px solid #334155',
                  color: '#cbd5e1',
                  fontFamily: 'monospace',
                  fontSize: '0.9rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem', display: 'block' }}>
                Solo minúsculas, números y guiones.
              </span>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8' }}>
                  Extracto / Resumen corto
                </label>
                <span style={{ fontSize: '0.75rem', color: excerpt.length > 500 ? '#f87171' : '#64748b' }}>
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
                  borderRadius: '0.5rem',
                  background: '#0d121f',
                  border: '1px solid #334155',
                  color: '#cbd5e1',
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
              background: '#0d121f',
              border: '1px solid #334155',
              borderRadius: '0.75rem',
              overflow: 'hidden',
              minHeight: '450px',
            }}
          >
            {/* Toolbar matching Figma Screen 04 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.5rem 0.75rem',
                borderBottom: '1px solid #1e293b',
                background: '#111827',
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

              <div style={{ width: '1px', height: '18px', background: '#334155', margin: '0 0.35rem' }} />

              {/* Insert / Upload Image */}
              <button
                type="button"
                onClick={() => setImageModalOpen(true)}
                title="Insertar o Subir Imagen"
                style={{ ...toolBtnStyle, color: '#38bdf8' }}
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

              <div style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#64748b' }}>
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
                      background: '#090d16',
                      border: 'none',
                      color: '#f8fafc',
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
                <div style={{ width: '1px', background: '#1e293b' }} />
              )}

              {/* Right Pane: Live HTML Preview */}
              {(viewMode === 'split' || viewMode === 'preview') && (
                <div
                  style={{
                    flex: 1,
                    padding: '1.25rem 1.75rem',
                    background: '#0b101c',
                    overflowY: 'auto',
                    borderLeft: viewMode === 'preview' ? 'none' : '1px solid #1e293b',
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
            background: '#0d121f',
            padding: '1.5rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
            flexShrink: 0,
          }}
        >
          {/* Tarjeta Portada */}
          <div
            style={{
              background: '#111827',
              border: '1px solid #1e293b',
              borderRadius: '0.75rem',
              padding: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>
                Imagen de Portada
              </h4>
              {coverUrl && (
                <button
                  type="button"
                  onClick={() => setCoverUrl('')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#f87171',
                    fontSize: '0.75rem',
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
                borderRadius: '0.5rem',
                background: '#090d16',
                border: '1px dashed #334155',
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
                  onError={(e) => {
                    (e.target as any).src = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600';
                  }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#64748b' }}>
                  <ImageIcon size={32} style={{ margin: '0 auto 0.4rem', opacity: 0.5 }} />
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
                borderRadius: '0.5rem',
                background: '#1e293b',
                color: '#38bdf8',
                border: '1px solid #334155',
                fontSize: '0.85rem',
                fontWeight: 600,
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
                  borderRadius: '0.4rem',
                  background: '#090d16',
                  border: '1px solid #334155',
                  color: '#cbd5e1',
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
              background: '#111827',
              border: '1px solid #1e293b',
              borderRadius: '0.75rem',
              padding: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>
                Categorías
              </h4>
              <button
                type="button"
                onClick={() => setIsAddingCat(!isAddingCat)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#818cf8',
                  fontSize: '0.75rem',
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
                    borderRadius: '0.35rem',
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: '0.8rem',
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
                    background: '#6366f1',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '0.35rem',
                    padding: '0.4rem 0.6rem',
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
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>No hay categorías aún. Crea una.</div>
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
                        color: isChecked ? '#fff' : '#94a3b8',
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
                        style={{ accentColor: '#6366f1', width: '16px', height: '16px', cursor: 'pointer' }}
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
              background: '#111827',
              border: '1px solid #1e293b',
              borderRadius: '0.75rem',
              padding: '1.25rem',
            }}
          >
            <h4 style={{ margin: '0 0 0.85rem', fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>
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
                    background: '#1e293b',
                    color: '#38bdf8',
                    padding: '0.2rem 0.55rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    border: '1px solid rgba(56, 189, 248, 0.2)',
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
                  borderRadius: '0.4rem',
                  background: '#090d16',
                  border: '1px solid #334155',
                  color: '#cbd5e1',
                  fontSize: '0.8rem',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={handleAddTag}
                style={{
                  background: '#1e293b',
                  color: '#fff',
                  border: '1px solid #334155',
                  borderRadius: '0.4rem',
                  padding: '0.5rem 0.75rem',
                  fontSize: '0.8rem',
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
            background: 'rgba(0, 0, 0, 0.75)',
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
              background: '#0d1322',
              border: '1px solid #334155',
              borderRadius: '0.85rem',
              width: '100%',
              maxWidth: '480px',
              padding: '1.5rem',
              boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: '#fff', fontSize: '1.15rem', fontWeight: 700 }}>
                Insertar imagen en el texto
              </h3>
              <button
                onClick={() => setImageModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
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
                  borderRadius: '0.5rem',
                  background: '#1e293b',
                  border: '1px dashed #475569',
                  color: '#38bdf8',
                  fontSize: '0.9rem',
                  fontWeight: 600,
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

              <div style={{ textAlign: 'center', color: '#64748b', fontSize: '0.8rem', marginBottom: '1rem' }}>
                — o introduce una URL directa —
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>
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
                    borderRadius: '0.4rem',
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: '0.85rem',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>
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
                    borderRadius: '0.4rem',
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: '0.85rem',
                    boxSizing: 'border-box',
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
                  borderRadius: '0.4rem',
                  background: '#1e293b',
                  color: '#cbd5e1',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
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
                  borderRadius: '0.4rem',
                  background: '#6366f1',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 600,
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
  color: '#94a3b8',
  padding: '0.35rem 0.5rem',
  borderRadius: '0.35rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.3rem',
};
