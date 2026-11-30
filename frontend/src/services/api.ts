import { CustomerOrder, EstimateResponse, MeasurementsInput, UpiConfigResponse } from '../types/order';
import { FabricItem, ShirtDesignConfig } from '../types/shirt';
import { AdminOrder, AuditLogEntry, BusinessSettings, PaymentQueueItem } from '../types/admin';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  getFabrics: () => request<{ allow_customer_own_fabric: boolean; fabrics: FabricItem[] }>('/api/fabrics'),
  getEstimate: (urgency: 'regular' | 'urgent') => request<EstimateResponse>(`/api/pricing/estimate?urgency=${urgency}`),
  getUpiConfig: () => request<UpiConfigResponse>('/api/payments/upi-config'),
  createOrder: (payload: {
    customer_name: string;
    customer_phone: string;
    fabric_source: 'customer_own' | 'studio';
    fabric_code: string | null;
    fabric_note: string;
    design: ShirtDesignConfig;
    measurements: MeasurementsInput;
    urgency: 'regular' | 'urgent';
    payment_method: 'upi_qr' | 'pay_at_workshop';
  }) => request<CustomerOrder>('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getOrder: (orderCode: string) => request<CustomerOrder>(`/api/orders/${encodeURIComponent(orderCode)}`),
  submitUpiReference: (orderCode: string, upiReferenceId: string) =>
    request<{ order_code: string; payment_status: string; message: string }>(
      `/api/payments/${encodeURIComponent(orderCode)}/submit-reference`,
      { method: 'POST', body: JSON.stringify({ upi_reference_id: upiReferenceId }) }
    ),

  // Admin endpoints (token kept in sessionStorage only, never cached by SW)
  adminLogin: (username: string, password: string) =>
    request<{ access_token: string; user: { username: string; role: string; can_verify_payments: boolean } }>(
      '/api/admin/login',
      { method: 'POST', body: JSON.stringify({ username, password }) }
    ),
  adminGetOrders: (token: string) =>
    request<{ orders: AdminOrder[] }>('/api/admin/orders', { headers: { Authorization: `Bearer ${token}` } }),
  adminUpdateOrder: (token: string, orderCode: string, payload: { tailoring_status: string; approved_amount_inr?: number }) =>
    request(`/api/admin/orders/${encodeURIComponent(orderCode)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  adminAddNote: (token: string, orderCode: string, note: string) =>
    request(`/api/admin/orders/${encodeURIComponent(orderCode)}/notes`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ note }),
    }),
  adminPaymentQueue: (token: string) =>
    request<{ queue: PaymentQueueItem[] }>('/api/admin/payments/queue', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  adminVerifyPayment: (token: string, orderCode: string, payment_status: string, note: string) =>
    request(`/api/admin/payments/${encodeURIComponent(orderCode)}/verify`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ payment_status, note }),
    }),
  adminGetSettings: (token: string) =>
    request<BusinessSettings>('/api/admin/settings', { headers: { Authorization: `Bearer ${token}` } }),
  adminUpdateSettings: (token: string, payload: Partial<BusinessSettings>) =>
    request('/api/admin/settings', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  adminUploadQr: (token: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request('/api/admin/settings/upi-qr', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
  },
  adminUpsertFabric: (token: string, payload: Omit<FabricItem, 'id'>) =>
    request('/api/admin/fabrics', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  adminGetAudit: (token: string) =>
    request<{ logs: AuditLogEntry[] }>('/api/admin/audit', { headers: { Authorization: `Bearer ${token}` } }),
};
