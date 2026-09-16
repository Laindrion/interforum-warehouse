import { api } from './api';
import type {
  Category,
  CategoryOption,
  Furniture,
  Paginated,
  FurnitureListResponse,
  DashboardStats,
  AuthUser,
  AuditEntry,
  FurnitureFilters,
  ExportFormat,
} from '@/types';

// ---------- Auth ----------
export const authApi = {
  login: (username: string, password: string) =>
    api.post<{ token: string; user: AuthUser }>('/auth/login', { username, password }).then((r) => r.data),
  me: () => api.get<{ user: AuthUser }>('/auth/me').then((r) => r.data.user),
  logout: () => api.post('/auth/logout').then((r) => r.data),
};

// ---------- Categories ----------
export const categoriesApi = {
  list: (params: { search?: string; temporary?: 'true' | 'false'; page?: number; limit?: number } = {}) =>
    api.get<Paginated<Category>>('/categories', { params }).then((r) => r.data),
  options: (search?: string) =>
    api.get<{ data: CategoryOption[] }>('/categories/options', { params: { search } }).then((r) => r.data.data),
  get: (id: number) => api.get<Category>(`/categories/${id}`).then((r) => r.data),
  create: (data: FormData) =>
    api.post<Category>('/categories', data, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  update: (id: number, data: FormData) =>
    api.put<Category>(`/categories/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  remove: (id: number) => api.delete(`/categories/${id}`).then((r) => r.data),
};

// ---------- Furniture ----------
export const furnitureApi = {
  list: (filters: FurnitureFilters = {}) =>
    api.get<FurnitureListResponse>('/furniture', { params: filters }).then((r) => r.data),
  get: (id: number) => api.get<Furniture>(`/furniture/${id}`).then((r) => r.data),
  create: (data: FormData) =>
    api.post<Furniture>('/furniture', data, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  update: (id: number, data: FormData) =>
    api.put<Furniture>(`/furniture/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
  remove: (id: number) => api.delete(`/furniture/${id}`).then((r) => r.data),
  /** Multi-format export (Excel / Word / PDF) with explicit selections. */
  exportFile: (payload: FurnitureFilters & { format: ExportFormat }) =>
    api.post('/furniture/export', payload, { responseType: 'blob' }).then((r) => r.data as Blob),
};

// ---------- Stats ----------
export const statsApi = {
  dashboard: () => api.get<DashboardStats>('/stats/dashboard').then((r) => r.data),
  audit: (params: { page?: number; limit?: number } = {}) =>
    api.get<Paginated<AuditEntry>>('/stats/audit', { params }).then((r) => r.data),
};
