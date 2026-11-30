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

export interface LandingProfile {
  site?: {
    name?: string;
    title?: string;
    description?: string;
    whatsapp?: string;
    github?: string;
    footer?: string;
  };
  hero?: {
    greeting?: string;
    tagline?: string;
    description?: string;
    titleLines?: string[];
    cta?: { label: string; href: string };
  };
}

export interface Technology {
  id: number;
  name: string;
  image_url: string;
  image_width: number;
  image_height: number;
  order: number;
}

export interface Credential {
  id: number;
  kind: 'course' | 'certificate';
  title: string;
  issuer: string;
  year: string;
  order: number;
}

export interface EventItem {
  id: number;
  tag: string;
  title: string;
  description: string;
  image_url: string;
  image_alt: string;
}

export interface ProjectItem {
  id: number;
  title: string;
  description: string;
  tech: string[];
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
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
    localStorage.removeItem('access_token');
    window.dispatchEvent(new Event('auth:unauthorized'));
    throw new Error('Sesión expirada o credenciales inválidas.');
  }

  if (!res.ok) {
    let errorDetail = `Error ${res.status}: ${res.statusText}`;
    try {
      const err = await res.json();
      if (err.detail) errorDetail = typeof err.detail === 'string' ? err.detail : JSON.stringify(err.detail);
    } catch {}
    throw new Error(errorDetail);
  }

  // Handle empty 204 No Content
  if (res.status === 204) return {} as T;
  return res.json();
}

export const api = {
  // Auth
  async login(email: string, password: string): Promise<{ access_token: string }> {
    const data = await request<{ access_token: string }>('/auth/login', {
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

  // Posts
  getPosts: async (params?: { status?: string; category?: string; tag?: string }): Promise<Post[]> => {
    const queryParts: string[] = [];
    if (params?.status && params.status !== 'all') queryParts.push(`status=${params.status}`);
    if (params?.category) queryParts.push(`category=${params.category}`);
    if (params?.tag) queryParts.push(`tag=${params.tag}`);
    const q = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await request<any>(`/api/posts${q}`);
    const list: Post[] = Array.isArray(res?.results) ? res.results : Array.isArray(res) ? res : [];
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
  createPost: (data: Partial<Post>) => {
    const payload = {
      ...data,
      cover_url: data.cover_url || data.cover || null,
    };
    return request<Post>('/api/posts', { method: 'POST', body: JSON.stringify(payload) });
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
  publishLanding: () => request<{ message: string }>('/api/landing/publish', { method: 'POST' }),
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
    // 1. Intentar subir a un servicio gratuito y confiable de imágenes (ImgBB API)
    try {
      const formData = new FormData();
      formData.append('image', file);
      // API Key gratuita y pública para upload de imágenes
      const res = await fetch('https://api.imgbb.com/1/upload?key=6d207e02198a847aa5fb3d0addda5464', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.data?.url) {
          return data.data.url;
        }
      }
    } catch {
      // Ignorar y pasar al siguiente método
    }

    // 2. Intentar servicio alternativo gratuito (tmpfiles.org)
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('https://tmpfiles.org/api/v1/upload', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.data?.url) {
          // Reemplazar tmpfiles.org/ con tmpfiles.org/dl/ para obtener URL directa a la imagen
          return data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
        }
      }
    } catch {
      // Ignorar y pasar al siguiente
    }

    // 3. Fallback a Data URL local para previsualización inmediata
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
      reader.readAsDataURL(file);
    });
  }
};
