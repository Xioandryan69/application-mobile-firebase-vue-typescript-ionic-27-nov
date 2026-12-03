import { authService } from './auth.service';

export interface Category {
  id: number;
  user_firebase_uid: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Task {
  id: number;
  user_firebase_uid: string;
  category_id: number | null;
  category_name?: string | null;
  category_color?: string | null;
  title: string;
  description: string | null;
  is_completed: boolean;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskHistoryEntry {
  id: number;
  user_firebase_uid: string;
  task_id: number | null;
  action: 'CREATE' | 'UPDATE' | 'COMPLETE' | 'REOPEN' | 'DELETE';
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  category_id?: number | null;
  due_date?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  category_id?: number | null;
  is_completed?: boolean;
  due_date?: string | null;
}

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await authService.getIdToken();
  if (!token) {
    throw new Error('Utilisateur non authentifié.');
  }

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Erreur HTTP ${response.status}`;
    throw new Error(message);
  }

  return data as T;
}

export const apiService = {
  // Catégories
  getCategories(): Promise<Category[]> {
    return request<Category[]>('/api/categories');
  },

  createCategory(name: string, color?: string): Promise<Category> {
    return request<Category>('/api/categories', {
      method: 'POST',
      body: JSON.stringify({ name, color }),
    });
  },

  // Tâches
  getTasks(categoryId?: number): Promise<Task[]> {
    const query = categoryId ? `?category_id=${encodeURIComponent(String(categoryId))}` : '';
    return request<Task[]>(`/api/tasks${query}`);
  },

  createTask(payload: CreateTaskInput): Promise<Task> {
    return request<Task>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateTask(id: number, payload: UpdateTaskInput): Promise<Task> {
    return request<Task>(`/api/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteTask(id: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/api/tasks/${id}`, {
      method: 'DELETE',
    });
  },

  // Historique
  getTaskHistory(): Promise<TaskHistoryEntry[]> {
    return request<TaskHistoryEntry[]>('/api/tasks/history');
  },
};