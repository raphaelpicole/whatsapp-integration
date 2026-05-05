const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function fetchAPI(endpoint: string, options?: RequestInit) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Sessions
  getSessions: () => fetchAPI('/api/sessions'),
  createSession: (data: { name: string }) => fetchAPI('/api/sessions', { method: 'POST', body: JSON.stringify(data) }),
  getSession: (id: string) => fetchAPI(`/api/sessions/${id}`),
  connectSession: (id: string) => fetchAPI(`/api/sessions/${id}/connect`, { method: 'POST' }),
  disconnectSession: (id: string) => fetchAPI(`/api/sessions/${id}/disconnect`, { method: 'POST' }),
  deleteSession: (id: string) => fetchAPI(`/api/sessions/${id}`, { method: 'DELETE' }),
  getQRCode: (id: string) => fetchAPI(`/api/sessions/${id}/qrcode`),

  // Messages
  getMessages: (sessionId: string, limit = 50, offset = 0) =>
    fetchAPI(`/api/messages?sessionId=${sessionId}&limit=${limit}&offset=${offset}`),
  sendMessage: (data: { sessionId: string; to: string; content: string }) =>
    fetchAPI('/api/messages', { method: 'POST', body: JSON.stringify(data) }),
  sendMedia: (data: { sessionId: string; to: string; mediaUrl: string; type: string; caption?: string }) =>
    fetchAPI('/api/messages/media', { method: 'POST', body: JSON.stringify(data) }),

  // Contacts
  getContacts: (sessionId: string) => fetchAPI(`/api/contacts?sessionId=${sessionId}`),
  getContact: (id: string) => fetchAPI(`/api/contacts/${id}`),
  syncContacts: (id: string) => fetchAPI(`/api/contacts/${id}/sync`, { method: 'POST' }),
};
