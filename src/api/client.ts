import type {
  EligibilityResponse,
  Farmer,
  ManagedFarmer,
  NotificationItem,
  PlanKey,
  PlanStatus,
  SavedScheme,
  Scheme,
  UploadedDocument,
} from '../types';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  health: () => request<{ ok: boolean; aiConfigured: boolean }>('/health'),

  register: (payload: Record<string, unknown>) =>
    request<{ farmer: Farmer }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (mobile: string, password?: string) =>
    request<{ farmer: Farmer }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ mobile, password }),
    }),

  sendOtp: (mobile: string) =>
    request<{ ok: boolean; message: string; demo_otp?: string }>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ mobile }),
    }),

  resetPassword: (mobile: string, otp: string, new_password: string) =>
    request<{ ok: boolean; message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ mobile, otp, new_password }),
    }),

  demoLogin: () =>
    request<{ farmer: Farmer }>('/auth/demo', {
      method: 'POST',
    }),

  updateFarmer: (id: number, payload: Partial<Farmer>) =>
    request<{ farmer: Farmer }>(`/farmers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getSchemes: (params?: { search?: string; category?: string; level?: string; recent?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.category && params.category !== 'All') query.set('category', params.category);
    if (params?.level && params.level !== 'All') query.set('level', params.level);
    if (params?.recent) query.set('recent', 'true');
    const qs = query.toString();
    return request<{ schemes: Scheme[] }>(`/schemes${qs ? `?${qs}` : ''}`);
  },

  getScheme: (slug: string) => request<{ scheme: Scheme }>(`/schemes/${slug}`),

  checkEligibility: (answers: Record<string, unknown>) =>
    request<EligibilityResponse>('/eligibility/check', {
      method: 'POST',
      body: JSON.stringify(answers),
    }),

  getSavedSchemes: (farmerId: number) =>
    request<{ saved: SavedScheme[] }>(`/farmers/${farmerId}/saved-schemes`),

  saveScheme: (
    farmerId: number,
    payload: {
      scheme_id: number;
      status?: 'saved' | 'in_progress' | 'applied';
      checklist?: Record<string, boolean>;
      notes?: string;
    }
  ) =>
    request<{ saved: SavedScheme }>(`/farmers/${farmerId}/saved-schemes`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  removeSavedScheme: (farmerId: number, schemeId: number) =>
    request<{ ok: boolean }>(`/farmers/${farmerId}/saved-schemes/${schemeId}`, {
      method: 'DELETE',
    }),

  getNotifications: (type?: string) =>
    request<{ notifications: NotificationItem[] }>(
      `/notifications${type && type !== 'all' ? `?type=${encodeURIComponent(type)}` : ''}`
    ),

  getChatHistory: (farmerId?: number | null, sessionId = 'default') => {
    const qs = farmerId
      ? `farmer_id=${farmerId}`
      : `session_id=${encodeURIComponent(sessionId)}`;
    return request<{ messages: Array<{ id: number; role: 'user' | 'assistant'; message: string; sources?: Array<{ title: string; url: string }>; created_at: string }> }>(
      `/chat/history?${qs}`
    );
  },

  sendChat: (payload: { message: string; language: string; farmer_id?: number | null; session_id?: string }) =>
    request<{ reply: string; sources: Array<{ title: string; url: string }>; provider: string }>('/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  clearChatHistory: (farmerId?: number | null, sessionId = 'default') => {
    const qs = farmerId
      ? `farmer_id=${farmerId}`
      : `session_id=${encodeURIComponent(sessionId)}`;
    return request<{ ok: boolean }>(`/chat/history?${qs}`, { method: 'DELETE' });
  },

  getPaymentStatus: (farmerId?: number | null, sessionId = 'default') => {
    const qs = farmerId
      ? `farmer_id=${farmerId}`
      : `session_id=${encodeURIComponent(sessionId)}`;
    return request<PlanStatus>(`/payments/status?${qs}`);
  },

  checkoutPlan: (payload: {
    plan_key: PlanKey;
    farmer_id?: number | null;
    session_id?: string;
    payment_method?: string;
    transaction_id: string;
  }) =>
    request<{ ok: boolean; transaction_id?: string } & PlanStatus>('/payments/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getUploadedDocuments: (farmerId: number) =>
    request<{ documents: UploadedDocument[] }>(`/farmers/${farmerId}/documents`),

  uploadDocument: (
    farmerId: number,
    payload: { doc_key: string; file_name: string; mime_type: string; image_data: string }
  ) =>
    request<{ document: UploadedDocument }>(`/farmers/${farmerId}/documents`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteDocument: (farmerId: number, docKey: string) =>
    request<{ ok: boolean }>(`/farmers/${farmerId}/documents/${encodeURIComponent(docKey)}`, {
      method: 'DELETE',
    }),

  getManagedFarmers: (agentId?: number | null, sessionId = 'default') => {
    const qs = agentId
      ? `agent_id=${agentId}`
      : `session_id=${encodeURIComponent(sessionId)}`;
    return request<{ farmers: ManagedFarmer[] }>(`/agent/farmers?${qs}`);
  },

  addManagedFarmer: (payload: Record<string, unknown>) =>
    request<{ farmer: ManagedFarmer; evaluation: EligibilityResponse }>('/agent/farmers', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  checkManagedFarmer: (id: number) =>
    request<{ farmer: ManagedFarmer; evaluation: EligibilityResponse }>(`/agent/farmers/${id}/check`, {
      method: 'POST',
    }),

  deleteManagedFarmer: (id: number) =>
    request<{ ok: boolean }>(`/agent/farmers/${id}`, { method: 'DELETE' }),
};
