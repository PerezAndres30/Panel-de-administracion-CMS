import React, { useState, useEffect } from 'react';
import { api, type TaxonomyItem } from '../api';
import { FolderTree, Tag, Plus, Check, AlertCircle } from 'lucide-react';

export const TaxonomiesView: React.FC = () => {
  const [categories, setCategories] = useState<TaxonomyItem[]>([]);
  const [tags, setTags] = useState<TaxonomyItem[]>([]);
  const [loading, setLoading] = useState(true);

  // New Category form
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');

  // New Tag form
  const [tagName, setTagName] = useState('');
  const [tagSlug, setTagSlug] = useState('');

  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadTaxonomies = async () => {
    setLoading(true);
    try {
      const [c, t] = await Promise.all([api.getCategories(), api.getTags()]);
      setCategories(c || []);
      setTags(t || []);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTaxonomies();
  }, []);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.createCategory({
        name: catName.trim(),
        slug: catSlug.trim() || undefined,
      });
      setCatName('');
      setCatSlug('');
      setMsg({ type: 'success', text: 'Categoría creada con éxito.' });
      loadTaxonomies();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagName.trim()) return;
    try {
      await api.createTag({
        name: tagName.trim(),
        slug: tagSlug.trim() || undefined,
      });
      setTagName('');
      setTagSlug('');
      setMsg({ type: 'success', text: 'Etiqueta creada con éxito.' });
      loadTaxonomies();
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.5rem', color: '#fff' }}>
          Categorías y Etiquetas
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
          Organiza las entradas de tu blog mediante taxonomías jerárquicas y etiquetas
        </p>
      </div>

      {msg && (
        <div
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '0.5rem',
            marginBottom: '1.5rem',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: msg.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            color: msg.type === 'success' ? '#6ee7b7' : '#fca5a5',
            border: `1px solid ${msg.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          }}
        >
          {msg.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
          <span>{msg.text}</span>
        </div>
      )}

      {loading ? (
        <div style={{ color: '#94a3b8', padding: '2rem 0' }}>Cargando taxonomías...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '2rem' }}>
          {/* Card Categorías matching Figma 07 */}
          <div
            style={{
              background: '#0d121f',
              border: '1px solid #1e293b',
              borderRadius: '1rem',
              padding: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '0.5rem',
                  background: 'rgba(99, 102, 241, 0.15)',
                  color: '#818cf8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FolderTree size={18} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>
                  Categorías ({categories.length})
                </h3>
              </div>
            </div>

            {/* Form to add category */}
            <form onSubmit={handleCreateCategory} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  required
                  placeholder="Nombre de categoría (ej. DevOps)"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.65rem 0.85rem',
                    borderRadius: '0.5rem',
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: '0.85rem',
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    background: '#6366f1',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '0.5rem',
                    padding: '0.65rem 1rem',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                  }}
                >
                  <Plus size={16} /> Agregar
                </button>
              </div>
            </form>

            {/* List of categories */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '350px', overflowY: 'auto' }}>
              {categories.length === 0 ? (
                <div style={{ color: '#64748b', fontSize: '0.85rem' }}>No hay categorías creadas.</div>
              ) : (
                categories.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: '#111827',
                      border: '1px solid #1e293b',
                      borderRadius: '0.5rem',
                      padding: '0.75rem 1rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>{c.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>/{c.slug}</div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        color: '#818cf8',
                        background: 'rgba(99, 102, 241, 0.1)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '9999px',
                      }}
                    >
                      ID #{c.id}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Card Etiquetas matching Figma 07 */}
          <div
            style={{
              background: '#0d121f',
              border: '1px solid #1e293b',
              borderRadius: '1rem',
              padding: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '0.5rem',
                  background: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Tag size={18} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>
                  Etiquetas ({tags.length})
                </h3>
              </div>
            </div>

            {/* Form to add tag */}
            <form onSubmit={handleCreateTag} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <input
                type="text"
                required
                placeholder="Nombre de etiqueta (ej. docker)"
                value={tagName}
                onChange={(e) => setTagName(e.target.value)}
                style={{
                  flex: 1,
                  padding: '0.65rem 0.85rem',
                  borderRadius: '0.5rem',
                  background: '#090d16',
                  border: '1px solid #334155',
                  color: '#fff',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                style={{
                  background: '#0284c7',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '0.5rem',
                  padding: '0.65rem 1rem',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
              >
                <Plus size={16} /> Agregar
              </button>
            </form>

            {/* Tag Chips cloud */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', maxHeight: '350px', overflowY: 'auto' }}>
              {tags.length === 0 ? (
                <div style={{ color: '#64748b', fontSize: '0.85rem' }}>No hay etiquetas creadas.</div>
              ) : (
                tags.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      background: '#111827',
                      border: '1px solid #1e293b',
                      padding: '0.4rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.85rem',
                      color: '#cbd5e1',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                    }}
                  >
                    <span style={{ color: '#38bdf8' }}>#</span>
                    <span>{t.name}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
