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
        <h2 style={{ fontSize: '1.85rem', fontWeight: 800, margin: '0 0 0.35rem', color: '#2a2437', letterSpacing: '-0.02em' }}>
          Categorías y Etiquetas
        </h2>
        <p style={{ color: '#5e566e', fontSize: '0.95rem', margin: 0 }}>
          Organiza las entradas de tu blog mediante taxonomías jerárquicas y etiquetas
        </p>
      </div>

      {msg && (
        <div
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '0.75rem',
            marginBottom: '1.5rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: msg.type === 'success' ? '#dcf3ee' : '#fdebd8',
            color: msg.type === 'success' ? '#0f6b60' : '#b8400f',
            border: `1px solid ${msg.type === 'success' ? '#b7e8de' : '#fed7aa'}`,
          }}
        >
          {msg.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
          <span>{msg.text}</span>
        </div>
      )}

      {loading ? (
        <div style={{ color: '#5e566e', padding: '2rem 0' }}>Cargando taxonomías...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '2rem' }}>
          {/* Card Categorías */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #f0dcc8',
              borderRadius: '1.25rem',
              padding: '1.5rem',
              boxShadow: '0 4px 20px rgba(42, 36, 55, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '0.65rem',
                  background: '#fdebd8',
                  color: '#b8400f',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FolderTree size={20} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#2a2437' }}>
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
                    borderRadius: '0.65rem',
                    background: '#fffbf7',
                    border: '1px solid #f0dcc8',
                    color: '#2a2437',
                    fontSize: '0.875rem',
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '0.65rem',
                    padding: '0.65rem 1.15rem',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    boxShadow: '0 4px 12px rgba(255, 122, 89, 0.3)',
                  }}
                >
                  <Plus size={16} /> Agregar
                </button>
              </div>
            </form>

            {/* List of categories */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '350px', overflowY: 'auto' }}>
              {categories.length === 0 ? (
                <div style={{ color: '#5e566e', fontSize: '0.85rem' }}>No hay categorías creadas.</div>
              ) : (
                categories.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: '#fffbf7',
                      border: '1px solid #f0dcc8',
                      borderRadius: '0.65rem',
                      padding: '0.75rem 1rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: '#2a2437', fontSize: '0.9rem' }}>{c.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#5e566e', fontFamily: 'monospace' }}>/{c.slug}</div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        color: '#b8400f',
                        background: '#fdebd8',
                        border: '1px solid #fed7aa',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '9999px',
                        fontWeight: 700,
                      }}
                    >
                      ID #{c.id}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Card Etiquetas */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #f0dcc8',
              borderRadius: '1.25rem',
              padding: '1.5rem',
              boxShadow: '0 4px 20px rgba(42, 36, 55, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '0.65rem',
                  background: '#dcf3ee',
                  color: '#0f6b60',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Tag size={20} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#2a2437' }}>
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
                  borderRadius: '0.65rem',
                  background: '#fffbf7',
                  border: '1px solid #f0dcc8',
                  color: '#2a2437',
                  fontSize: '0.875rem',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                style={{
                  background: 'linear-gradient(135deg, #ff7a59 0%, #ff6440 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '0.65rem',
                  padding: '0.65rem 1.15rem',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  boxShadow: '0 4px 12px rgba(255, 122, 89, 0.3)',
                }}
              >
                <Plus size={16} /> Agregar
              </button>
            </form>

            {/* Tag Chips cloud */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', maxHeight: '350px', overflowY: 'auto' }}>
              {tags.length === 0 ? (
                <div style={{ color: '#5e566e', fontSize: '0.85rem' }}>No hay etiquetas creadas.</div>
              ) : (
                tags.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      background: '#dcf3ee',
                      border: '1px solid #b7e8de',
                      padding: '0.4rem 0.8rem',
                      borderRadius: '9999px',
                      fontSize: '0.85rem',
                      color: '#0f6b60',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                    }}
                  >
                    <span style={{ color: '#ff7a59', fontWeight: 800 }}>#</span>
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
