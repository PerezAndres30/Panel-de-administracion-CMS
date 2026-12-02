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
  Edit3,
  Plus,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  LayoutTemplate,
  ChevronDown
} from 'lucide-react';
import { marked } from 'marked';
import {
  ANY_ELEMENT_SELECTOR,
  BRAND_COLOR_SWATCHES,
  domToMarkdown,
  EDITABLE_TEXT_SELECTOR,
  FULL_TEMPLATES,
  joinFormBlocksToMarkdown,
  POST_TEMPLATES,
  replaceOrRemoveTemplateOccurrence,
  splitMarkdownIntoFormBlocks,
  type FormBlock,
  type PostTemplateDef,
  type TemplateField,
} from './postTemplates';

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

  // UI state (modo Visual por defecto, o Edición por formularios)
  const [viewMode, setViewMode] = useState<'editor' | 'preview'>('preview');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [modalImageUrl, setModalImageUrl] = useState('');
  const [modalImageAlt, setModalImageAlt] = useState('');
  const [modalImagePos, setModalImagePos] = useState<'center' | 'left' | 'right'>('center');
  const [modalImageSize, setModalImageSize] = useState<'100%' | '70%' | '45%'>('100%');
  const [templateMenuOpen, setTemplateMenuOpen] = useState(false);
  const [fullTemplateMenuOpen, setFullTemplateMenuOpen] = useState(false);
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    h2: false,
    list: false,
  });
  const [editingTemplate, setEditingTemplate] = useState<{
    template: PostTemplateDef;
    values: Record<string, string>;
    occurrenceIndex: number | null;
  } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const isSyncingFromPreview = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inlineFileInputRef = useRef<HTMLInputElement>(null);
  const templateMenuRef = useRef<HTMLDivElement>(null);
  const fullTemplateMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!templateMenuOpen && !fullTemplateMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (templateMenuRef.current && !templateMenuRef.current.contains(e.target as Node)) {
        setTemplateMenuOpen(false);
      }
      if (fullTemplateMenuRef.current && !fullTemplateMenuRef.current.contains(e.target as Node)) {
        setFullTemplateMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [templateMenuOpen, fullTemplateMenuOpen]);

  const refreshActiveFormats = () => {
    const container = previewRef.current;
    const sel = window.getSelection();
    if (!container || !sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!container.contains(range.commonAncestorContainer)) return;

    savedRangeRef.current = range.cloneRange();
    const anchorEl =
      sel.anchorNode?.nodeType === Node.ELEMENT_NODE
        ? (sel.anchorNode as HTMLElement)
        : sel.anchorNode?.parentElement;

    let bold = false;
    let italic = false;
    let list = false;
    try {
      bold = document.queryCommandState('bold');
      italic = document.queryCommandState('italic');
      list = document.queryCommandState('insertUnorderedList');
    } catch {}
    const h2 = Boolean(anchorEl?.closest('h2'));
    setActiveFormats({ bold, italic, h2, list });
  };

  useEffect(() => {
    document.addEventListener('selectionchange', refreshActiveFormats);
    return () => document.removeEventListener('selectionchange', refreshActiveFormats);
  }, []);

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

  // Format markdown or visual WYSIWYG helper
  const insertFormatting = (prefix: string, suffix: string = '', placeholder: string = 'texto') => {
    const textarea = textareaRef.current;
    if (!textarea) {
      const container = previewRef.current;
      if (!container) return;
      container.focus();
      if (savedRangeRef.current && container.contains(savedRangeRef.current.commonAncestorContainer)) {
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(savedRangeRef.current);
        }
      }
      if (prefix === '**') {
        document.execCommand('bold');
      } else if (prefix === '*') {
        document.execCommand('italic');
      } else if (prefix === '## ') {
        const isH2 = activeFormats.h2;
        document.execCommand('formatBlock', false, isH2 ? 'p' : 'h2');
      } else if (prefix === '- ') {
        document.execCommand('insertUnorderedList');
      } else if (prefix === '[') {
        const url = window.prompt('URL del enlace:', 'https://');
        if (url) document.execCommand('createLink', false, url);
      } else if (prefix.startsWith('```')) {
        document.execCommand('insertHTML', false, `<pre><code>${placeholder}</code></pre><p><br></p>`);
      } else if (placeholder.includes('![')) {
        const match = /!\[([^\]]*)\]\(([^)]+)\)/.exec(placeholder.trim());
        if (match) {
          document.execCommand('insertHTML', false, `<img src="${match[2]}" alt="${match[1]}" /><p><br></p>`);
        }
      } else if (placeholder.trim().startsWith('<img ')) {
        document.execCommand('insertHTML', false, `${placeholder.trim()}<p><br></p>`);
      }
      syncFromPreview();
      refreshActiveFormats();
      return;
    }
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

  // Insert structural HTML/CSS element at cursor (never nested inside another element)
  const insertTemplate = (snippet: string) => {
    const cleanSnippet = snippet.trim();
    const textarea = textareaRef.current;
    if (!textarea) {
      const container = previewRef.current;
      if (!container) {
        const nextValue = bodyMd.trim() ? `${bodyMd.trimEnd()}\n\n${cleanSnippet}\n\n` : `${cleanSnippet}\n\n`;
        setBodyMd(nextValue);
        setTemplateMenuOpen(false);
        return;
      }

      const temp = document.createElement('div');
      temp.innerHTML = cleanSnippet;
      const newEl = temp.firstElementChild as HTMLElement | null;
      if (!newEl) return;

      const spacer = document.createElement('p');
      spacer.innerHTML = '<br>';

      let anchorBlock: Node | null = null;
      const range = savedRangeRef.current;
      if (range && container.contains(range.startContainer)) {
        const startEl =
          range.startContainer.nodeType === Node.ELEMENT_NODE
            ? (range.startContainer as HTMLElement)
            : range.startContainer.parentElement;
        const enclosingElement = startEl?.closest(ANY_ELEMENT_SELECTOR) as HTMLElement | null;
        if (enclosingElement && container.contains(enclosingElement)) {
          // Nunca anidar un elemento dentro de otro: insertar justo después del elemento actual
          anchorBlock = enclosingElement;
        } else {
          let node: Node | null = range.startContainer;
          while (node && node.parentNode !== container) {
            node = node.parentNode;
          }
          anchorBlock = node;
        }
      }

      if (anchorBlock && anchorBlock.parentNode === container) {
        const isEmptyP =
          anchorBlock instanceof HTMLElement &&
          anchorBlock.tagName === 'P' &&
          !(anchorBlock.textContent || '').trim() &&
          !anchorBlock.querySelector('img');
        if (isEmptyP) {
          container.replaceChild(newEl, anchorBlock);
          container.insertBefore(spacer, newEl.nextSibling);
        } else {
          container.insertBefore(newEl, anchorBlock.nextSibling);
          container.insertBefore(spacer, newEl.nextSibling);
        }
      } else {
        container.appendChild(newEl);
        container.appendChild(spacer);
      }

      hydrateElementBlocks(container);
      syncFromPreview();
      setTemplateMenuOpen(false);

      // Colocar cursor en el nuevo párrafo debajo del elemento insertado
      const sel = window.getSelection();
      if (sel) {
        const nextRange = document.createRange();
        nextRange.selectNodeContents(spacer);
        nextRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nextRange);
        savedRangeRef.current = nextRange.cloneRange();
      }
      return;
    }

    let insertPos = textarea.selectionStart;
    const current = textarea.value;
    // Evitar anidar dentro de otro <div class="tpl-..."> en modo Código/Dividido
    const before = current.slice(0, insertPos);
    const tplOpenMatches = [...before.matchAll(/<div\s+class="tpl-[^"]+"[^>]*>/gi)];
    if (tplOpenMatches.length > 0) {
      const lastOpen = tplOpenMatches[tplOpenMatches.length - 1];
      let depth = 0;
      const tagRegex = /<\/?div\b[^>]*>/gi;
      tagRegex.lastIndex = lastOpen.index!;
      let m: RegExpExecArray | null;
      while ((m = tagRegex.exec(current)) !== null) {
        if (m[0].toLowerCase().startsWith('</div')) {
          depth--;
          if (depth === 0) {
            const closeEnd = m.index + m[0].length;
            if (insertPos > lastOpen.index! && insertPos < closeEnd) {
              insertPos = closeEnd;
            }
            break;
          }
        } else {
          depth++;
        }
      }
    }

    const prefix = insertPos > 0 && !current.substring(0, insertPos).endsWith('\n\n') ? '\n\n' : '';
    const suffix = '\n\n';
    const insertion = `${prefix}${cleanSnippet}${suffix}`;
    const nextValue = current.substring(0, insertPos) + insertion + current.substring(insertPos);
    setBodyMd(nextValue);
    setTemplateMenuOpen(false);

    setTimeout(() => {
      textarea.focus();
      const caret = insertPos + insertion.length;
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

      if (publishImmediate && initialPost?.status !== 'published') {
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

  const syncFromPreview = () => {
    const container = previewRef.current;
    if (!container) return;
    isSyncingFromPreview.current = true;
    setBodyMd(domToMarkdown(container));
  };

  const hydrateElementBlocks = (container: HTMLElement) => {
    for (const tpl of POST_TEMPLATES) {
      const blocks = Array.from(container.querySelectorAll<HTMLElement>(tpl.selector));
      blocks.forEach((blockEl, occurrenceIndex) => {
        blockEl.contentEditable = 'false';
        blockEl.querySelectorAll<HTMLElement>(EDITABLE_TEXT_SELECTOR).forEach((el) => {
          el.contentEditable = 'true';
          el.spellcheck = true;
        });

        if (!blockEl.querySelector('.tpl-block-gear')) {
          const gear = document.createElement('button');
          gear.type = 'button';
          gear.className = 'tpl-block-gear';
          gear.contentEditable = 'false';
          gear.textContent = '⚙ Ajustar / Quitar';
          gear.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            setEditingTemplate({
              template: tpl,
              values: { ...tpl.defaults, ...tpl.extract(blockEl) },
              occurrenceIndex,
            });
          });
          blockEl.appendChild(gear);
        }
      });
    }
  };

  // Renderizar HTML en previewRef y habilitar edición directa en línea
  useEffect(() => {
    const container = previewRef.current;
    if (!container) return;
    if (isSyncingFromPreview.current) {
      isSyncingFromPreview.current = false;
      return;
    }
    // Evitar re-renderizar el DOM mientras el usuario escribe dentro del preview
    if (document.activeElement && container.contains(document.activeElement)) return;

    let html = '';
    if (bodyMd.trim()) {
      try {
        html = marked.parse(bodyMd) as string;
      } catch {
        html = '<p>Error al renderizar contenido.</p>';
      }
    }
    container.innerHTML = html;
    hydrateElementBlocks(container);
  }, [bodyMd, viewMode, editingTemplate]);

  // Sincronizar cambios escritos directamente en el preview hacia bodyMd
  const handlePreviewBlur = () => {
    syncFromPreview();
  };

  // Evitar que los enlaces dentro de elementos editables naveguen al hacer clic para editar su texto
  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const anchor = target.closest('a');
    if (anchor && e.currentTarget.contains(anchor)) {
      e.preventDefault();
    }
  };

  const handleSaveTemplateModal = () => {
    if (!editingTemplate) return;
    const html = editingTemplate.template.render(editingTemplate.values);
    if (editingTemplate.occurrenceIndex === null) {
      insertTemplate(html);
    } else {
      setBodyMd((prev) =>
        replaceOrRemoveTemplateOccurrence(prev, editingTemplate.template.id, editingTemplate.occurrenceIndex!, html)
      );
    }
    setEditingTemplate(null);
  };

  const handleDeleteTemplateBlock = () => {
    if (!editingTemplate || editingTemplate.occurrenceIndex === null) return;
    setBodyMd((prev) =>
      replaceOrRemoveTemplateOccurrence(prev, editingTemplate.template.id, editingTemplate.occurrenceIndex!, null)
    );
    setEditingTemplate(null);
  };

  const firstCategoryName = allCategories.find((c) => selectedCatIds.includes(c.id))?.name;
  const bodyWords = bodyMd.trim() ? bodyMd.trim().split(/\s+/).length : 0;
  const readTimeMin = Math.max(1, Math.ceil(bodyWords / 200));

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
              onClick={() => setViewMode('preview')}
              title="Editor Visual (recomendado)"
              style={{
                background: viewMode === 'preview' ? '#ff7a59' : 'transparent',
                color: viewMode === 'preview' ? '#2a2437' : '#c4bccc',
                fontWeight: viewMode === 'preview' ? 700 : 500,
                border: 'none',
                padding: '0.4rem 0.75rem',
                borderRadius: '0.45rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.8rem',
              }}
            >
              <Eye size={15} /> Visual
            </button>
            <button
              onClick={() => setViewMode('editor')}
              title="Edición por formularios"
              style={{
                background: viewMode === 'editor' ? '#ff7a59' : 'transparent',
                color: viewMode === 'editor' ? '#2a2437' : '#c4bccc',
                fontWeight: viewMode === 'editor' ? 700 : 500,
                border: 'none',
                padding: '0.4rem 0.75rem',
                borderRadius: '0.45rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.8rem',
              }}
            >
              <Edit3 size={15} /> Edición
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

          {/* Extracto (Slug se genera automáticamente desde el título) */}
          <div style={{ marginBottom: '1.25rem' }}>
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
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertFormatting('**', '**', 'negrita')}
                title="Negrita (B)"
                style={activeFormats.bold ? activeToolBtnStyle : toolBtnStyle}
              >
                <Bold size={16} />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertFormatting('*', '*', 'cursiva')}
                title="Cursiva (I)"
                style={activeFormats.italic ? activeToolBtnStyle : toolBtnStyle}
              >
                <Italic size={16} />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertFormatting('## ', '', 'Título de sección')}
                title="Encabezado (H2)"
                style={activeFormats.h2 ? activeToolBtnStyle : toolBtnStyle}
              >
                <Heading2 size={16} />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertFormatting('[', '](https://ejemplo.com)', 'enlace')}
                title="Enlace"
                style={toolBtnStyle}
              >
                <LinkIcon size={16} />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertFormatting('```ts\n', '\n```', '// Código aquí')}
                title="Bloque de código"
                style={toolBtnStyle}
              >
                <Code size={16} />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertFormatting('- ', '', 'Elemento de lista')}
                title="Lista con viñetas"
                style={activeFormats.list ? activeToolBtnStyle : toolBtnStyle}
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

              {/* Elementos Dropdown (Bloques con formas y vista previa visual) */}
              <div ref={templateMenuRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setFullTemplateMenuOpen(false);
                    setTemplateMenuOpen((prev) => !prev);
                  }}
                  title="Insertar elemento visual en la posición del cursor"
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
                  <span style={{ fontSize: '0.8rem' }}>Elementos</span>
                  <ChevronDown size={14} />
                </button>

                {templateMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 0.45rem)',
                      left: 0,
                      width: '540px',
                      maxWidth: 'calc(100vw - 4rem)',
                      maxHeight: '410px',
                      overflowY: 'auto',
                      background: '#fff7ed',
                      border: '1px solid #f0dcc8',
                      borderRadius: '0.85rem',
                      boxShadow: '0 18px 44px rgba(42, 36, 55, 0.35)',
                      padding: '0.75rem',
                      zIndex: 50,
                    }}
                  >
                    <div
                      style={{
                        padding: '0.2rem 0.25rem 0.55rem',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: '#8a8296',
                        borderBottom: '1px solid #f0dcc8',
                        marginBottom: '0.65rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span>Elementos visuales</span>
                      <span style={{ fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>
                        Haz clic para insertar y editar en el preview
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                        gap: '0.6rem',
                      }}
                    >
                      {POST_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => {
                            setTemplateMenuOpen(false);
                            insertTemplate(tpl.render(tpl.defaults));
                          }}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            background: '#ffffff',
                            border: '1px solid #f0dcc8',
                            borderRadius: '0.7rem',
                            padding: '0.55rem',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.45rem',
                            transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = '#ff7a59';
                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(255, 122, 89, 0.18)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = '#f0dcc8';
                            e.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          {/* Mini previsualización visual real del elemento */}
                          <div
                            style={{
                              width: '100%',
                              height: '92px',
                              borderRadius: '0.5rem',
                              background: '#fff7ed',
                              border: '1px solid #f0dcc8',
                              overflow: 'hidden',
                              position: 'relative',
                              pointerEvents: 'none',
                              padding: '0.45rem',
                            }}
                          >
                            <div
                              className="markdown-preview-body element-mini-preview"
                              style={{
                                transform: 'scale(0.38)',
                                transformOrigin: 'top left',
                                width: '255%',
                              }}
                              dangerouslySetInnerHTML={{ __html: tpl.render(tpl.defaults) }}
                            />
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2a2437' }}>
                              {tpl.name}
                            </span>
                            <span
                              style={{
                                fontSize: '0.66rem',
                                fontWeight: 700,
                                padding: '0.1rem 0.45rem',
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
                          <span style={{ fontSize: '0.73rem', color: '#5e566e', lineHeight: 1.3 }}>
                            {tpl.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Plantillas completas predefinidas (multi-elemento con vista previa) */}
              <div ref={fullTemplateMenuRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setTemplateMenuOpen(false);
                    setFullTemplateMenuOpen((prev) => !prev);
                  }}
                  title="Cargar una plantilla completa con varios elementos listos para rellenar"
                  style={{
                    ...toolBtnStyle,
                    color: fullTemplateMenuOpen ? '#fff7ed' : '#2a2437',
                    background: fullTemplateMenuOpen ? '#2a2437' : '#ffffff',
                    border: '1px solid #d9c5b4',
                    padding: '0.35rem 0.7rem',
                    fontWeight: 700,
                  }}
                >
                  <Sparkles size={15} />
                  <span style={{ fontSize: '0.8rem' }}>Plantillas</span>
                  <ChevronDown size={14} />
                </button>

                {fullTemplateMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 0.45rem)',
                      left: 0,
                      width: '560px',
                      maxWidth: 'calc(100vw - 4rem)',
                      maxHeight: '440px',
                      overflowY: 'auto',
                      background: '#fff7ed',
                      border: '1px solid #f0dcc8',
                      borderRadius: '0.85rem',
                      boxShadow: '0 18px 44px rgba(42, 36, 55, 0.35)',
                      padding: '0.75rem',
                      zIndex: 50,
                    }}
                  >
                    <div
                      style={{
                        padding: '0.2rem 0.25rem 0.55rem',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: '#8a8296',
                        borderBottom: '1px solid #f0dcc8',
                        marginBottom: '0.65rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span>Plantillas completas</span>
                      <span style={{ fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>
                        Estructura completa lista para rellenar
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                        gap: '0.65rem',
                      }}
                    >
                      {FULL_TEMPLATES.map((ft) => (
                        <button
                          key={ft.id}
                          type="button"
                          onClick={() => {
                            if (
                              bodyMd.trim() &&
                              !window.confirm('¿Reemplazar el contenido actual con esta plantilla completa?')
                            ) {
                              return;
                            }
                            setFullTemplateMenuOpen(false);
                            setBodyMd(ft.content);
                          }}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            background: '#ffffff',
                            border: '1px solid #f0dcc8',
                            borderRadius: '0.75rem',
                            padding: '0.6rem',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.45rem',
                            transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = '#ff7a59';
                            e.currentTarget.style.boxShadow = '0 6px 16px rgba(255, 122, 89, 0.18)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = '#f0dcc8';
                            e.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          <div
                            style={{
                              width: '100%',
                              height: '132px',
                              borderRadius: '0.5rem',
                              background: '#fff7ed',
                              border: '1px solid #f0dcc8',
                              overflow: 'hidden',
                              position: 'relative',
                              pointerEvents: 'none',
                              padding: '0.45rem',
                            }}
                          >
                            <div
                              className="markdown-preview-body element-mini-preview"
                              style={{
                                transform: 'scale(0.3)',
                                transformOrigin: 'top left',
                                width: '325%',
                              }}
                              dangerouslySetInnerHTML={{ __html: marked.parse(ft.content) as string }}
                            />
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#2a2437' }}>
                              {ft.name}
                            </span>
                            <span
                              style={{
                                fontSize: '0.66rem',
                                fontWeight: 700,
                                padding: '0.1rem 0.45rem',
                                borderRadius: '9999px',
                                background: '#2a2437',
                                color: '#fff7ed',
                                flexShrink: 0,
                              }}
                            >
                              {ft.badge}
                            </span>
                          </div>
                          <span style={{ fontSize: '0.73rem', color: '#5e566e', lineHeight: 1.3 }}>
                            {ft.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#8a8296', fontWeight: 600 }}>
                Markdown · Vista previa en vivo
              </div>
            </div>

            {/* Editor Content Area */}
            <div style={{ display: 'flex', flex: 1, minHeight: '380px' }}>
              {/* Modo Edición: Formularios claros por bloques (sin terminal) */}
              {viewMode === 'editor' && (
                <div
                  style={{
                    flex: 1,
                    padding: '1.5rem 2rem',
                    background: '#fff7ed',
                    overflowY: 'auto',
                  }}
                >
                  <div style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {(() => {
                      const formBlocks = splitMarkdownIntoFormBlocks(bodyMd);
                      const updateBlocks = (next: FormBlock[]) => setBodyMd(joinFormBlocksToMarkdown(next));

                      if (formBlocks.length === 0) {
                        return (
                          <div
                            style={{
                              background: '#ffffff',
                              border: '1px dashed #e2c8af',
                              borderRadius: '1rem',
                              padding: '2rem',
                              textAlign: 'center',
                              color: '#5e566e',
                            }}
                          >
                            <p style={{ margin: '0 0 1rem', fontSize: '0.95rem' }}>
                              Tu entrada aún no tiene bloques. Agrega una sección de texto o elige un elemento/plantilla arriba.
                            </p>
                            <button
                              type="button"
                              onClick={() => updateBlocks([{ kind: 'text', text: 'Escribe aquí el contenido de tu sección...' }])}
                              style={{
                                background: '#ff7a59',
                                color: '#2a2437',
                                border: 'none',
                                borderRadius: '0.65rem',
                                padding: '0.55rem 1.1rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontSize: '0.85rem',
                              }}
                            >
                              + Agregar sección de texto
                            </button>
                          </div>
                        );
                      }

                      return (
                        <>
                          {formBlocks.map((blk, idx) => (
                            <div
                              key={idx}
                              style={{
                                background: '#ffffff',
                                border: '1px solid #f0dcc8',
                                borderRadius: '1rem',
                                padding: '1.15rem 1.25rem',
                                boxShadow: '0 4px 14px rgba(42, 36, 55, 0.04)',
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  marginBottom: '0.85rem',
                                  paddingBottom: '0.55rem',
                                  borderBottom: '1px solid #f0dcc8',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <span
                                    style={{
                                      fontSize: '0.7rem',
                                      fontWeight: 700,
                                      padding: '0.15rem 0.55rem',
                                      borderRadius: '9999px',
                                      background: blk.kind === 'element' ? '#fdebd8' : '#dcf3ee',
                                      color: blk.kind === 'element' ? '#b8400f' : '#0f6b60',
                                    }}
                                  >
                                    {blk.kind === 'element' ? blk.template.badge : 'Texto'}
                                  </span>
                                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#2a2437' }}>
                                    {blk.kind === 'element' ? blk.template.name : `Sección de texto ${idx + 1}`}
                                  </span>
                                </div>

                                <div style={{ display: 'flex', gap: '0.35rem' }}>
                                  {idx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = [...formBlocks];
                                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                        updateBlocks(next);
                                      }}
                                      style={{
                                        background: '#fff7ed',
                                        border: '1px solid #f0dcc8',
                                        color: '#5e566e',
                                        borderRadius: '0.45rem',
                                        padding: '0.25rem 0.55rem',
                                        fontSize: '0.75rem',
                                        cursor: 'pointer',
                                      }}
                                      title="Subir bloque"
                                    >
                                      ↑
                                    </button>
                                  )}
                                  {idx < formBlocks.length - 1 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = [...formBlocks];
                                        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                                        updateBlocks(next);
                                      }}
                                      style={{
                                        background: '#fff7ed',
                                        border: '1px solid #f0dcc8',
                                        color: '#5e566e',
                                        borderRadius: '0.45rem',
                                        padding: '0.25rem 0.55rem',
                                        fontSize: '0.75rem',
                                        cursor: 'pointer',
                                      }}
                                      title="Bajar bloque"
                                    >
                                      ↓
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => updateBlocks(formBlocks.filter((_, i) => i !== idx))}
                                    style={{
                                      background: '#fee2e2',
                                      border: 'none',
                                      color: '#b91c1c',
                                      borderRadius: '0.45rem',
                                      padding: '0.25rem 0.6rem',
                                      fontSize: '0.75rem',
                                      fontWeight: 600,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    Quitar
                                  </button>
                                </div>
                              </div>

                              {blk.kind === 'element' ? (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                                  {blk.template.fields.map((field) => (
                                    <div key={field.key} style={{ gridColumn: field.type === 'textarea' || field.type === 'color' ? '1 / -1' : undefined }}>
                                      <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#5e566e', marginBottom: '0.3rem' }}>
                                        {field.label}
                                      </label>
                                      {renderTemplateFieldControl(
                                        field,
                                        blk.values[field.key] ?? blk.template.defaults[field.key] ?? '',
                                        (val) => {
                                          const next = [...formBlocks];
                                          next[idx] = { ...blk, values: { ...blk.values, [field.key]: val } };
                                          updateBlocks(next);
                                        }
                                      )}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <textarea
                                  rows={Math.max(3, Math.min(10, blk.text.split('\n').length + 1))}
                                  value={blk.text}
                                  onChange={(e) => {
                                    const next = [...formBlocks];
                                    next[idx] = { kind: 'text', text: e.target.value };
                                    updateBlocks(next);
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '0.7rem 0.85rem',
                                    borderRadius: '0.65rem',
                                    background: '#fff7ed',
                                    border: '1px solid #f0dcc8',
                                    color: '#2a2437',
                                    fontFamily: 'inherit',
                                    fontSize: '0.92rem',
                                    lineHeight: '1.6',
                                    outline: 'none',
                                    resize: 'vertical',
                                    boxSizing: 'border-box',
                                  }}
                                />
                              )}
                            </div>
                          ))}

                          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '0.25rem' }}>
                            <button
                              type="button"
                              onClick={() => updateBlocks([...formBlocks, { kind: 'text', text: 'Nuevo párrafo...' }])}
                              style={{
                                background: '#ffffff',
                                border: '1px solid #f0dcc8',
                                color: '#b8400f',
                                borderRadius: '0.65rem',
                                padding: '0.55rem 1.1rem',
                                fontWeight: 700,
                                fontSize: '0.84rem',
                                cursor: 'pointer',
                              }}
                            >
                              + Agregar sección de texto
                            </button>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Modo Visual: Previsualizador WYSIWYG 1:1 con el blog */}
              {viewMode === 'preview' && (
                <div
                  style={{
                    flex: 1,
                    padding: '1.75rem 2rem',
                    background: '#fff7ed',
                    overflowY: 'auto',
                  }}
                >
                  <article style={{ maxWidth: '780px', margin: '0 auto' }}>
                    {/* Category Badge */}
                    {firstCategoryName && (
                      <div style={{ marginBottom: '1.25rem' }}>
                        <span
                          style={{
                            background: '#dcf3ee',
                            border: '1px solid rgba(15, 107, 96, 0.2)',
                            color: '#0f6b60',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.08em',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                          }}
                        >
                          {firstCategoryName}
                        </span>
                      </div>
                    )}

                    {/* Article Header (título editable directamente desde abajo, sincronizado arriba) */}
                    <header style={{ marginBottom: '2rem' }}>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Título de tu entrada..."
                        aria-label="Título de la entrada"
                        style={{
                          width: '100%',
                          background: 'transparent',
                          border: '1px dashed transparent',
                          borderRadius: '0.5rem',
                          padding: '0.15rem 0.25rem',
                          margin: '0 0 0.75rem -0.25rem',
                          fontSize: 'clamp(1.85rem, 3.5vw, 2.65rem)',
                          fontWeight: 700,
                          letterSpacing: '-0.035em',
                          color: '#2a2437',
                          lineHeight: 1.15,
                          outline: 'none',
                          boxSizing: 'border-box',
                          transition: 'border-color 0.15s ease, background 0.15s ease',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = '#ff7a59';
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.7)';
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'transparent';
                          e.currentTarget.style.background = 'transparent';
                        }}
                      />

                      {excerpt.trim() && (
                        <p
                          style={{
                            fontSize: '1.15rem',
                            color: '#5e566e',
                            lineHeight: 1.6,
                            margin: '0 0 1.25rem',
                          }}
                        >
                          {excerpt}
                        </p>
                      )}

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.75rem',
                          padding: '0.85rem 0',
                          borderTop: '1px solid #f0dcc8',
                          borderBottom: '1px solid #f0dcc8',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src="/img/yo.jpg"
                            alt="Andrés Pérez"
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: '2px solid #ff7a59',
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: 700, color: '#2a2437', fontSize: '0.9rem' }}>Andrés Pérez</div>
                            <div style={{ fontSize: '0.8rem', color: '#5e566e' }}>
                              Vista previa · ⏱️ {readTimeMin} min de lectura
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#8a8296', fontWeight: 600 }}>
                          Haz clic en cualquier texto de un elemento para editarlo aquí
                        </span>
                      </div>
                    </header>

                    {/* Cover Image */}
                    {coverUrl.trim() && (
                      <div
                        style={{
                          marginBottom: '2.25rem',
                          borderRadius: '1rem',
                          overflow: 'hidden',
                          border: '1px solid #f0dcc8',
                          background: '#ffffff',
                          boxShadow: '0 12px 28px -10px rgba(42, 36, 55, 0.08)',
                        }}
                      >
                        <img
                          src={coverUrl}
                          alt={title || 'Portada'}
                          style={{ width: '100%', height: 'auto', maxHeight: '420px', objectFit: 'cover', display: 'block' }}
                        />
                      </div>
                    )}

                    {/* Prose Content (direct inline WYSIWYG editing) */}
                    <div
                      ref={previewRef}
                      contentEditable
                      suppressContentEditableWarning
                      className="markdown-preview-body interactive-preview-body"
                      onClick={handlePreviewClick}
                      onInput={syncFromPreview}
                      onKeyUp={refreshActiveFormats}
                      onMouseUp={refreshActiveFormats}
                      onBlurCapture={handlePreviewBlur}
                    />

                    {/* Tags */}
                    {selectedTagNames.length > 0 && (
                      <div
                        style={{
                          marginTop: '2.5rem',
                          paddingTop: '1.25rem',
                          borderTop: '1px solid #f0dcc8',
                          display: 'flex',
                          gap: '0.5rem',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontSize: '0.85rem', color: '#5e566e', fontWeight: 600 }}>Temas:</span>
                        {selectedTagNames.map((t) => (
                          <span
                            key={t}
                            style={{
                              background: '#dcf3ee',
                              color: '#0f6b60',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              padding: '0.25rem 0.75rem',
                              borderRadius: '9999px',
                              border: '1px solid rgba(15, 107, 96, 0.15)',
                            }}
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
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

              <div style={{ marginBottom: '0.75rem' }}>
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5e566e', marginBottom: '0.3rem' }}>
                    Posición de la imagen
                  </label>
                  <select
                    value={modalImagePos}
                    onChange={(e) => setModalImagePos(e.target.value as 'center' | 'left' | 'right')}
                    style={{
                      width: '100%',
                      padding: '0.55rem',
                      borderRadius: '0.55rem',
                      background: '#fff7ed',
                      border: '1px solid #f0dcc8',
                      color: '#2a2437',
                      fontSize: '0.85rem',
                      outline: 'none',
                    }}
                  >
                    <option value="center">Centrada</option>
                    <option value="left">Izquierda</option>
                    <option value="right">Derecha</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#5e566e', marginBottom: '0.3rem' }}>
                    Tamaño de la imagen
                  </label>
                  <select
                    value={modalImageSize}
                    onChange={(e) => setModalImageSize(e.target.value as '100%' | '70%' | '45%')}
                    style={{
                      width: '100%',
                      padding: '0.55rem',
                      borderRadius: '0.55rem',
                      background: '#fff7ed',
                      border: '1px solid #f0dcc8',
                      color: '#2a2437',
                      fontSize: '0.85rem',
                      outline: 'none',
                    }}
                  >
                    <option value="100%">Ancho completo (100%)</option>
                    <option value="70%">Mediano (70%)</option>
                    <option value="45%">Pequeño (45%)</option>
                  </select>
                </div>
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
                    const alt = (modalImageAlt.trim() || 'imagen').replace(/"/g, '&quot;');
                    const url = modalImageUrl.trim().replace(/"/g, '&quot;');
                    const margin =
                      modalImagePos === 'center'
                        ? '1.5rem auto'
                        : modalImagePos === 'left'
                        ? '1.5rem auto 1.5rem 0'
                        : '1.5rem 0 1.5rem auto';
                    const tag =
                      modalImagePos === 'center' && modalImageSize === '100%'
                        ? `\n![${alt}](${url})\n`
                        : `\n<img src="${url}" alt="${alt}" style="width: ${modalImageSize}; display: block; margin: ${margin};" />\n`;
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

      {/* Visual Template Editor Modal (Insert or Edit block without touching HTML) */}
      {editingTemplate && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(42, 36, 55, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1150,
            padding: '1.5rem',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #f0dcc8',
              borderRadius: '1.15rem',
              width: '100%',
              maxWidth: '540px',
              maxHeight: '88vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px rgba(42, 36, 55, 0.25)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '1.15rem 1.5rem',
                background: '#2a2437',
                color: '#ffffff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#ff9c82' }}>
                  {editingTemplate.occurrenceIndex === null ? 'Insertar bloque visual' : 'Editar bloque visual'}
                </div>
                <h3 style={{ margin: '0.15rem 0 0', fontSize: '1.1rem', fontWeight: 700 }}>
                  {editingTemplate.template.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                style={{ background: 'none', border: 'none', color: '#c4bccc', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '1.35rem 1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {editingTemplate.template.fields.map((field) => (
                <div key={field.key}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: '#2a2437',
                      marginBottom: '0.35rem',
                    }}
                  >
                    {field.label}
                  </label>
                  {renderTemplateFieldControl(
                    field,
                    editingTemplate.values[field.key] ?? editingTemplate.template.defaults[field.key] ?? '',
                    (val) =>
                      setEditingTemplate((prev) =>
                        prev ? { ...prev, values: { ...prev.values, [field.key]: val } } : null
                      )
                  )}
                </div>
              ))}
            </div>

            <div
              style={{
                padding: '1rem 1.5rem',
                borderTop: '1px solid #f0dcc8',
                background: '#fff7ed',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <div>
                {editingTemplate.occurrenceIndex !== null && (
                  <button
                    type="button"
                    onClick={handleDeleteTemplateBlock}
                    style={{
                      padding: '0.55rem 0.9rem',
                      borderRadius: '0.55rem',
                      background: '#fee2e2',
                      color: '#b91c1c',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    Quitar bloque
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.65rem' }}>
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                  style={{
                    padding: '0.55rem 1rem',
                    borderRadius: '0.55rem',
                    background: '#fdebd8',
                    color: '#5e566e',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveTemplateModal}
                  style={{
                    padding: '0.55rem 1.25rem',
                    borderRadius: '0.55rem',
                    background: '#ff7a59',
                    color: '#2a2437',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  {editingTemplate.occurrenceIndex === null ? 'Insertar bloque' : 'Guardar cambios'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const renderTemplateFieldControl = (
  field: TemplateField,
  value: string,
  onChange: (val: string) => void
) => {
  if (field.type === 'color') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#2a2437'}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: '38px',
            height: '34px',
            padding: '2px',
            borderRadius: '0.45rem',
            border: '1px solid #f0dcc8',
            background: '#ffffff',
            cursor: 'pointer',
          }}
        />
        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
          {BRAND_COLOR_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => onChange(swatch)}
              title={swatch}
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '9999px',
                background: swatch,
                border: value.toLowerCase() === swatch.toLowerCase() ? '2px solid #ff7a59' : '1px solid #d9c5b4',
                cursor: 'pointer',
                padding: 0,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (field.type === 'select') {
    return (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: '0.55rem 0.75rem',
          borderRadius: '0.55rem',
          background: '#fff7ed',
          border: '1px solid #f0dcc8',
          color: '#2a2437',
          fontSize: '0.88rem',
          outline: 'none',
          boxSizing: 'border-box',
        }}
      >
        {(field.options || []).map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === 'textarea') {
    return (
      <textarea
        rows={3}
        placeholder={field.placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: '0.55rem 0.75rem',
          borderRadius: '0.55rem',
          background: '#fff7ed',
          border: '1px solid #f0dcc8',
          color: '#2a2437',
          fontSize: '0.88rem',
          fontFamily: 'inherit',
          outline: 'none',
          resize: 'vertical',
          boxSizing: 'border-box',
        }}
      />
    );
  }

  return (
    <input
      type="text"
      placeholder={field.placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: '100%',
        padding: '0.55rem 0.75rem',
        borderRadius: '0.55rem',
        background: '#fff7ed',
        border: '1px solid #f0dcc8',
        color: '#2a2437',
        fontSize: '0.88rem',
        outline: 'none',
        boxSizing: 'border-box',
      }}
    />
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

const activeToolBtnStyle: React.CSSProperties = {
  ...toolBtnStyle,
  background: '#ff7a59',
  color: '#2a2437',
  fontWeight: 700,
  boxShadow: '0 2px 6px rgba(255, 122, 89, 0.35)',
};
