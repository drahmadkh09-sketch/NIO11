import { Account, Metric, AuditLog, Insight, Settings, Alert, ScheduledPost, ReadyAsset } from './types';

const API_BASE = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('nio_relay_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': token } : {})
  };
};

export const api = {
  async verifyToken(token: string): Promise<boolean> {
    const res = await fetch(`${API_BASE}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token })
    });
    return res.ok;
  },

  async getAccounts(): Promise<Account[]> {
    try {
      const res = await fetch(`${API_BASE}/accounts`, { headers: getHeaders() });
      if (!res.ok) {
        console.error(`Failed to fetch accounts: ${res.status} ${res.statusText}`);
        return [];
      }
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Error fetching accounts:', error);
      return [];
    }
  },

  async createAccount(account: Partial<Account>): Promise<Account> {
    const res = await fetch(`${API_BASE}/accounts`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(account)
    });
    if (!res.ok) throw new Error('Failed to create account');
    return res.json();
  },

  async updateAccount(id: number, account: Partial<Account>): Promise<Account> {
    const res = await fetch(`${API_BASE}/accounts/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(account)
    });
    if (!res.ok) throw new Error('Failed to update account');
    return res.json();
  },

  async resolveHandle(platform: string, handle: string): Promise<{ id: string }> {
    const res = await fetch(`${API_BASE}/resolve-handle?platform=${platform}&handle=${handle}`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to resolve handle');
    return res.json();
  },

  async getMetrics(accountId: number): Promise<Metric[]> {
    const res = await fetch(`${API_BASE}/metrics/${accountId}`, { headers: getHeaders() });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  },

  async getRealtimeMetrics(accountId: number): Promise<any> {
    const res = await fetch(`${API_BASE}/metrics/${accountId}/realtime`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch realtime metrics');
    return res.json();
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    const res = await fetch(`${API_BASE}/audit-logs`, { headers: getHeaders() });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  },

  async addAuditLog(log: Partial<AuditLog>): Promise<AuditLog> {
    const res = await fetch(`${API_BASE}/audit-logs`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(log)
    });
    if (!res.ok) throw new Error('Failed to add audit log');
    return res.json();
  },

  async batchUpdateAuditLogs(ids: number[], updates: Partial<AuditLog>): Promise<void> {
    const res = await fetch(`${API_BASE}/audit-logs/batch`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ ids, updates })
    });
    if (!res.ok) throw new Error('Failed to batch update audit logs');
  },

  async getInsights(): Promise<Insight[]> {
    const res = await fetch(`${API_BASE}/insights`, { headers: getHeaders() });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  },

  async addInsight(insight: { content: string; tags: number[] }): Promise<Insight> {
    const res = await fetch(`${API_BASE}/insights`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(insight)
    });
    if (!res.ok) throw new Error('Failed to add insight');
    return res.json();
  },

  async getSettings(): Promise<Settings> {
    try {
      const res = await fetch(`${API_BASE}/settings`, { headers: getHeaders() });
      if (!res.ok) {
        console.error(`Failed to fetch settings: ${res.status} ${res.statusText}`);
        throw new Error('Unauthorized');
      }
      return res.json();
    } catch (error) {
      console.error('Error fetching settings:', error);
      throw error;
    }
  },

  async updateSettings(key: string, value: any): Promise<void> {
    await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ key, value })
    });
  },

  async testKey(provider: string, key: string): Promise<void> {
    const res = await fetch(`${API_BASE}/test-key`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ provider, key })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Key test failed');
    }
  },

  async getAlerts(): Promise<Alert[]> {
    const res = await fetch(`${API_BASE}/alerts`, { headers: getHeaders() });
    return res.json();
  },

  async resolveAlert(id: number): Promise<void> {
    await fetch(`${API_BASE}/alerts/${id}/resolve`, { method: 'POST', headers: getHeaders() });
  },

  async getScheduledPosts(): Promise<ScheduledPost[]> {
    const res = await fetch(`${API_BASE}/scheduled-posts`, { headers: getHeaders() });
    return res.json();
  },

  async schedulePost(post: Partial<ScheduledPost>): Promise<ScheduledPost> {
    const res = await fetch(`${API_BASE}/scheduled-posts`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(post)
    });
    if (!res.ok) throw new Error('Failed to schedule post');
    return res.json();
  },

  async deleteScheduledPost(id: number): Promise<void> {
    const res = await fetch(`${API_BASE}/scheduled-posts/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete scheduled post');
  },

  async getReadyAssets(): Promise<ReadyAsset[]> {
    const res = await fetch(`${API_BASE}/ready-assets`, { headers: getHeaders() });
    return res.json();
  },

  async getExternalAssets(): Promise<ReadyAsset[]> {
    const res = await fetch(`${API_BASE}/external-assets`, { headers: getHeaders() });
    return res.json();
  },

  async uploadReadyAssets(file: File): Promise<void> {
    const token = localStorage.getItem('nio_relay_token');
    const formData = new FormData();
    formData.append('file', file);
    await fetch(`${API_BASE}/ready-assets/upload`, {
      method: 'POST',
      headers: token ? { 'Authorization': token } : {},
      body: formData
    });
  },

  async exportAccounts(): Promise<void> {
    const token = localStorage.getItem('nio_relay_token');
    window.open(`${API_BASE}/accounts/export?token=${token}`, '_blank');
  },

  async importAccounts(file: File): Promise<void> {
    const token = localStorage.getItem('nio_relay_token');
    const formData = new FormData();
    formData.append('file', file);
    await fetch(`${API_BASE}/accounts/import`, {
      method: 'POST',
      headers: token ? { 'Authorization': token } : {},
      body: formData
    });
  },

  async triggerIngestion(): Promise<void> {
    const res = await fetch(`${API_BASE}/ingest`, { method: 'POST', headers: getHeaders() });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Ingestion trigger failed');
    }
  },

  async triggerAccountIngest(accountId: number): Promise<void> {
    await fetch(`${API_BASE}/ingest/${accountId}`, { method: 'POST', headers: getHeaders() });
  },

  async getIngestionStatus(): Promise<{ status: string; lastRun: string | null; error: string | null }> {
    const res = await fetch(`${API_BASE}/ingest/status`, { headers: getHeaders() });
    return res.json();
  },

  async getSystemStatus(): Promise<{ youtube: boolean; meta: boolean; gemini: boolean; meta_expired: boolean }> {
    const res = await fetch(`${API_BASE}/system/status`, { headers: getHeaders() });
    return res.json();
  }
};
