import { CustomerOrder, PaymentStatus } from './order';

export interface InternalNote {
  id: number;
  order_code: string;
  author: string;
  note: string;
  created_at: string;
}

export interface AdminOrder extends CustomerOrder {
  customer_phone: string;
  payment_verified_by: string | null;
  payment_verified_at: string | null;
  internal_notes: InternalNote[];
}

export interface PaymentQueueItem {
  order_code: string;
  customer_name: string;
  approved_amount_inr: number | null;
  payment_status: PaymentStatus;
  upi_reference_id: string | null;
  updated_at: string;
}

export interface BusinessSettings {
  workshop_daily_capacity_sets: number;
  reference_set_regular_inr: number;
  reference_set_urgent_inr: number;
  single_shirt_regular_inr: number | null;
  single_shirt_urgent_inr: number | null;
  allow_customer_own_fabric: boolean;
  collect_upi_reference: boolean;
  owner_qr_configured: boolean;
}

export interface AuditLogEntry {
  id: number;
  actor: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: Record<string, unknown>;
  created_at: string;
}
