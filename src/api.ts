export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body_md: string;
  cover?: string | null;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
  published_at?: string | null;
  categories: { id: number; name: string; slug: string }[];
  tags: { id: number; name: string; slug: string }[];
}

export interface PostStats {
  post_id: number;
  views: number;
  unique_sessions: number;
  last_view_at: string | null;
  daily?: { date: string; views: number }[];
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
  getPosts: async (params?: { status?: string }): Promise<Post[]> => {
    const q = params?.status ? `?status=${params.status}` : '';
    const res = await request<any>(`/api/posts${q}`);
    if (res && Array.isArray(res.results)) return res.results;
    if (Array.isArray(res)) return res;
    return [];
  },
  getPost: (id: number) => request<Post>(`/api/posts/${id}`),
  createPost: (data: Partial<Post>) => request<Post>('/api/posts', { method: 'POST', body: JSON.stringify(data) }),
  updatePost: (id: number, data: Partial<Post>) => request<Post>(`/api/posts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deletePost: (id: number) => request<void>(`/api/posts/${id}`, { method: 'DELETE' }),
  publishPost: (id: number) => request<{ status: string }>(`/api/posts/${id}/publish`, { method: 'POST' }),
  unpublishPost: (id: number) => request<{ status: string }>(`/api/posts/${id}/unpublish`, { method: 'POST' }),
  getPostStats: (id: number) => request<PostStats>(`/api/posts/${id}/stats`),

  // Landing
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
};
