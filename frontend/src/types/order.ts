import { ShirtDesignConfig } from './shirt';

export type PaymentStatus =
  | 'Not Paid'
  | 'Verification Pending'
  | 'Paid'
  | 'Payment Failed'
  | 'Refund Pending'
  | 'Refunded';

export type TailoringStatus =
  | 'Order Placed'
  | 'Fabric Checked'
  | 'Cutting'
  | 'Stitching'
  | 'Finishing'
  | 'Ready for Pickup';

export interface MeasurementsInput {
  unit: 'in' | 'cm';
  in_shop_measurement: boolean;
  collar?: number;
  chest?: number;
  waist?: number;
  shoulder?: number;
  sleeve_length?: number;
  shirt_length?: number;
}

export interface EstimateResponse {
  estimate_status: 'approved' | 'price_estimate_pending';
  approved_amount_inr: number | null;
  urgency?: 'regular' | 'urgent';
  reference_set_note?: string;
  message: string;
}

export interface UpiConfigResponse {
  owner_qr_configured: boolean;
  demo_mode: boolean;
  collect_upi_reference: boolean;
  qr_image_url: string | null;
  security_notice: string;
}

export interface CustomerOrder {
  order_code: string;
  customer_name: string;
  fabric_source: 'customer_own' | 'studio';
  fabric_code: string | null;
  fabric_note: string;
  design: ShirtDesignConfig;
  measurements: MeasurementsInput;
  urgency: 'regular' | 'urgent';
  estimate_status: 'approved' | 'price_estimate_pending';
  approved_amount_inr: number | null;
  tailoring_status: TailoringStatus;
  payment_status: PaymentStatus;
  payment_method: 'upi_qr' | 'pay_at_workshop';
  upi_reference_id: string | null;
  created_at: string;
  updated_at: string;
}
