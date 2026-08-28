import { apiClient } from './client';
import { ApiResponse, ClientInvoice } from '../types';

export interface CreateOrderParams {
  amount: number; // in Rupees or Paise (min 100 paise / ₹1)
  currency?: string;
  applicationId?: number;
  receipt?: string;
  notes?: Record<string, any>;
}

export interface CreateOrderResponse {
  order_id: string;
  id: string;
  amount: number; // in paise
  currency: string;
  key_id: string;
  receipt?: string;
  paymentReference?: string;
}

export interface VerifyPaymentParams {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyPaymentResponse {
  verified: boolean;
  order_id: string;
  payment_id: string;
  message: string;
  invoice?: any;
}

export const paymentsApi = {
  listMyInvoices: async () => {
    const res = await apiClient.get<ApiResponse<ClientInvoice[]>>('/payments');
    return res.data;
  },

  createOrder: async (data: CreateOrderParams) => {
    const res = await apiClient.post<ApiResponse<CreateOrderResponse>>('/payments/create-order', data);
    return res.data;
  },

  verifyPayment: async (data: VerifyPaymentParams) => {
    const res = await apiClient.post<ApiResponse<VerifyPaymentResponse>>('/payments/verify-payment', data);
    return res.data;
  },
};
