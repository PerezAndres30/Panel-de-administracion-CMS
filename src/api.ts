export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface TaxonomyItem {
  id: number;
  name: string;
  slug: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body_md: string;
  cover_url?: string | null;
  cover?: string | null;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  published_at?: string | null;
  categories: TaxonomyItem[];
  tags: TaxonomyItem[];
  category_ids?: number[];
  tag_ids?: number[];
}

export interface PostPreview {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body_md: string;
  body_html: string;
  cover_url?: string | null;
  status: string;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
  categories: TaxonomyItem[];
  tags: TaxonomyItem[];
}

export interface DailyViews {
  date: string;
  views: number;
}

export interface PostStats {
  post_id: number;
  views: number;
  unique_sessions: number;
  last_view_at: string | null;
  daily?: DailyViews[];
}

export interface LandingStatus {
  has_unpublished_changes: boolean;
  changed_at?: string | null;
  published_at?: string | null;
}

/** Misma forma que GET /api/landing/profile del CMS (snake_case). */
export interface LandingProfile {
  site?: {
    name?: string;
    title?: string;
    description?: string;
    whatsapp?: string;
    github?: string;
    footer?: string;
  };
  nav?: { label: string; href: string }[];
  hero?: {
    greeting?: string;
    title_lines?: string[];
    tagline?: string;
    description?: string;
    cta_label?: string;
    cta_href?: string;
    logo_alt?: string;
    photo_alt?: string;
  };
  sections?: Record<'skills' | 'projects' | 'events' | 'credentials', { eyebrow: string; title: string }>;
}

export interface Technology {
  id: number;
  name: string;
  image_url: string;
  image_width: number;
  image_height: number;
  position: number;
}

export interface Credential {
  id: number;
  kind: 'course' | 'certificate';
  title: string;
  issuer: string;
  year: string;
  position: number;
}

export interface EventItem {
  id: number;
  tag: string;
  title: string;
  description: string;
  image_url: string;
  image_alt: string;
  image_width?: number;
  image_height?: number;
  position?: number;
}

export interface ProjectItem {
  id: number;
  title: string;
  description: string;
  tech: string[];
  position?: number;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/** Extrae el mensaje del formato de error del CMS: { error: { code, message, details } }. */
async function errorMessage(res: Response): Promise<string> {
  let message = `Error ${res.status}: ${res.statusText}`;
  try {
    const body = await res.json();
    const err = body?.error;
    if (err?.message) {
      message = err.message;
      // En los 422, details trae {campo: motivo}
      const fields = err.details && typeof err.details === 'object' ? Object.entries(err.details) : [];
      if (fields.length > 0) message += ': ' + fields.map(([k, v]) => `${k} (${v})`).join('; ');
    } else if (typeof body?.detail === 'string') {
      message = body.detail; // respaldo para respuestas que no vengan del CMS
    }
  } catch {}
  return message;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers,
    },
  });

  if (res.status === 401) {
    // En el login, un 401 son credenciales incorrectas: se muestra el mensaje del CMS y no se cierra ninguna sesión
    if (endpoint !== '/auth/login') {
      localStorage.removeItem('access_token');
      window.dispatchEvent(new Event('auth:unauthorized'));
      throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.');
    }
    throw new Error(await errorMessage(res));
  }

  if (res.status === 429) {
    const wait = res.headers.get('Retry-After');
    const base = await errorMessage(res);
    throw new Error(wait ? `${base}. Intenta de nuevo en ${wait} s.` : base);
  }

  if (!res.ok) {
    throw new Error(await errorMessage(res));
  }

  // Handle empty 204 No Content
  if (res.status === 204) return {} as T;
  return res.json();
}

export const api = {
  // Auth
  async login(email: string, password: string): Promise<{ access_token: string; token_type: string; expires_in: number }> {
    const data = await request<{ access_token: string; token_type: string; expires_in: number }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('access_token', data.access_token);
    return data;
  },
  logout() {
    localStorage.removeItem('access_token');
  },
  isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token');
  },
  /** Rol del usuario ('admin' | 'editor') leído del JWT. Solo sirve para mostrarlo: el CMS es quien autoriza. */
  getRole(): 'admin' | 'editor' | null {
    try {
      const payload = localStorage.getItem('access_token')?.split('.')[1];
      if (!payload) return null;
      const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
      return json.role === 'admin' || json.role === 'editor' ? json.role : null;
    } catch {
      return null;
    }
  },

  // Posts
  getPosts: async (params?: { status?: string; category?: string; tag?: string }): Promise<Post[]> => {
    const queryParts: string[] = [];
    if (params?.status && params.status !== 'all') queryParts.push(`status=${params.status}`);
    if (params?.category) queryParts.push(`category=${params.category}`);
    if (params?.tag) queryParts.push(`tag=${params.tag}`);
    const PAGE_SIZE = 100; // máximo que acepta el CMS
    const list: Post[] = [];
    for (let page = 1; ; page++) {
      const q = `?${[...queryParts, `page=${page}`, `page_size=${PAGE_SIZE}`].join('&')}`;
      const res = await request<{ count: number; results: Post[] }>(`/api/posts${q}`);
      const results = Array.isArray(res?.results) ? res.results : [];
      list.push(...results);
      if (results.length === 0 || list.length >= (res?.count ?? 0)) break;
    }
    return list.map(p => ({
      ...p,
      cover_url: p.cover_url || p.cover || null,
      cover: p.cover_url || p.cover || null
    }));
  },
  getPost: async (id: number): Promise<Post> => {
    const p = await request<Post>(`/api/posts/${id}`);
    return {
      ...p,
      cover_url: p.cover_url || p.cover || null,
      cover: p.cover_url || p.cover || null
    };
  },
  /** idempotencyKey: la misma clave con los mismos datos devuelve el post ya creado en vez de duplicarlo (el CMS la recuerda 24 h). */
  createPost: (data: Partial<Post>, idempotencyKey?: string) => {
    const payload = {
      ...data,
      cover_url: data.cover_url || data.cover || null,
    };
    return request<Post>('/api/posts', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    });
  },
  updatePost: (id: number, data: Partial<Post>) => {
    const payload = {
      ...data,
      cover_url: data.cover_url || data.cover || null,
    };
    return request<Post>(`/api/posts/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
  },
  deletePost: (id: number) => request<void>(`/api/posts/${id}`, { method: 'DELETE' }),
  publishPost: (id: number) => request<{ status: string }>(`/api/posts/${id}/publish`, { method: 'POST' }),
  unpublishPost: (id: number) => request<{ status: string }>(`/api/posts/${id}/unpublish`, { method: 'POST' }),
  archivePost: (id: number) => request<{ status: string }>(`/api/posts/${id}/archive`, { method: 'POST' }),
  restorePost: (id: number) => request<{ status: string }>(`/api/posts/${id}/restore`, { method: 'POST' }),
  getPostPreview: (id: number) => request<PostPreview>(`/api/posts/${id}/preview`),
  getPostStats: (id: number) => request<PostStats>(`/api/posts/${id}/stats`),

  // Taxonomies
  getCategories: () => request<TaxonomyItem[]>('/api/categories'),
  createCategory: (data: { name: string; slug?: string }) =>
    request<TaxonomyItem>('/api/categories', { method: 'POST', body: JSON.stringify(data) }),
  getTags: () => request<TaxonomyItem[]>('/api/tags'),
  createTag: (data: { name: string; slug?: string }) =>
    request<TaxonomyItem>('/api/tags', { method: 'POST', body: JSON.stringify(data) }),

  // Landing & Portfolio
  getLandingStatus: () => request<LandingStatus>('/api/landing/status'),
  publishLanding: () => request<LandingStatus>('/api/landing/publish', { method: 'POST' }),
  getProfile: () => request<LandingProfile>('/api/landing/profile'),
  updateProfile: (data: any) => request<LandingProfile>('/api/landing/profile', { method: 'PATCH', body: JSON.stringify(data) }),

  // Technologies
  getTechnologies: () => request<Technology[]>('/api/landing/technologies'),
  createTechnology: (data: Partial<Technology>) => request<Technology>('/api/landing/technologies', { method: 'POST', body: JSON.stringify(data) }),
  deleteTechnology: (id: number) => request<void>(`/api/landing/technologies/${id}`, { method: 'DELETE' }),
  reorderTechnologies: (ids: number[]) => request<void>('/api/landing/technologies/order', { method: 'PUT', body: JSON.stringify({ ids }) }),

  // Credentials
  getCredentials: () => request<Credential[]>('/api/landing/credentials'),
  createCredential: (data: Partial<Credential>) => request<Credential>('/api/landing/credentials', { method: 'POST', body: JSON.stringify(data) }),
  deleteCredential: (id: number) => request<void>(`/api/landing/credentials/${id}`, { method: 'DELETE' }),

  // Events
  getEvents: () => request<EventItem[]>('/api/landing/events'),
  createEvent: (data: Partial<EventItem>) => request<EventItem>('/api/landing/events', { method: 'POST', body: JSON.stringify(data) }),
  deleteEvent: (id: number) => request<void>(`/api/landing/events/${id}`, { method: 'DELETE' }),

  // Projects
  getProjects: () => request<ProjectItem[]>('/api/landing/projects'),
  createProject: (data: Partial<ProjectItem>) => request<ProjectItem>('/api/landing/projects', { method: 'POST', body: JSON.stringify(data) }),
  deleteProject: (id: number) => request<void>(`/api/landing/projects/${id}`, { method: 'DELETE' }),

  // Image Upload Helper
  async uploadImage(file: File): Promise<string> {
    // 1. Subir directamente a Imgur API (CORS habilitado, almacenamiento CDN permanente)
    const imgurClientIds = String(import.meta.env.VITE_IMGUR_CLIENT_IDS || '').split(',').map((s: string) => s.trim()).filter(Boolean);
    if (imgurClientIds.length === 0) {
      throw new Error('La subida de imágenes no está configurada (falta VITE_IMGUR_CLIENT_IDS). Introduce una URL directa.');
    }
    for (const clientId of imgurClientIds) {
      try {
        const formData = new FormData();
        formData.append('image', file);
        const res = await fetch('https://api.imgur.com/3/image', {
          method: 'POST',
          headers: {
            Authorization: `Client-ID ${clientId}`,
          },
          body: formData,
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.data?.link) {
            return data.data.link;
          }
        }
      } catch (err) {
        console.warn('Fallo un intento de subida a Imgur:', err);
      }
    }

    throw new Error('No se pudo subir la imagen al servidor. Por favor verifica tu conexión o introduce una URL directa.');
  }
};
