import { paymentsApi, VerifyPaymentResponse } from '../api/payments.api';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface RazorpayCheckoutOptions {
  amount: number; // in Rupees or Paise (min 100 paise / ₹1)
  currency?: string;
  applicationId?: number;
  receipt?: string;
  notes?: Record<string, any>;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  onSuccess?: (verifyResult: VerifyPaymentResponse, rawPayment: any) => void;
  onError?: (error: Error | string) => void;
  onDismiss?: () => void;
}

/**
 * Dynamically ensures the Razorpay Checkout script is loaded in the DOM.
 */
export const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      console.error('Failed to load Razorpay Checkout SDK.');
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

/**
 * Executes Razorpay Standard Web Checkout flow:
 * 1. Calls backend to create order (/api/v1/payments/create-order)
 * 2. Opens Razorpay Standard modal
 * 3. On success, calls backend to verify HMAC signature (/api/v1/payments/verify-payment)
 */
export const initiateRazorpayCheckout = async (options: RazorpayCheckoutOptions): Promise<void> => {
  const isLoaded = await loadRazorpayScript();
  if (!isLoaded || !window.Razorpay) {
    const errorMsg = 'Payment gateway SDK could not be loaded. Please check your internet connection.';
    options.onError?.(new Error(errorMsg));
    throw new Error(errorMsg);
  }

  // 1. Create order on backend
  const orderRes = await paymentsApi.createOrder({
    amount: options.amount,
    currency: options.currency || 'INR',
    applicationId: options.applicationId,
    receipt: options.receipt,
    notes: options.notes,
  });

  if (!orderRes.success || !orderRes.data) {
    const errorMsg = orderRes.message || 'Failed to initialize payment order with server.';
    options.onError?.(new Error(errorMsg));
    throw new Error(errorMsg);
  }

  const order = orderRes.data;
  const keyId = order.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_TUV1RNYgaTrxr3';

  // 2. Configure Razorpay Standard Checkout options
  const razorpayOptions = {
    key: keyId,
    amount: order.amount, // in paise
    currency: order.currency || 'INR',
    name: 'ANS Tax Consultancy',
    description: 'Statutory Tax & Consultancy Services Payment',
    image: '/logo.png',
    order_id: order.order_id || order.id,
    prefill: {
      name: options.prefill?.name || '',
      email: options.prefill?.email || '',
      contact: options.prefill?.contact || '',
    },
    notes: {
      receipt: order.receipt || '',
      paymentReference: order.paymentReference || '',
      ...options.notes,
    },
    theme: {
      color: '#d97706', // amber-600
    },
    modal: {
      ondismiss: () => {
        options.onDismiss?.();
      },
    },
    handler: async (response: {
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
    }) => {
      try {
        // 3. Verify signature on backend
        const verifyRes = await paymentsApi.verifyPayment({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });

        if (verifyRes.success && verifyRes.data) {
          options.onSuccess?.(verifyRes.data, response);
        } else {
          const err = new Error(verifyRes.message || 'Payment signature verification failed.');
          options.onError?.(err);
        }
      } catch (err: any) {
        const errorMsg =
          err.response?.data?.message || err.message || 'Payment signature verification failed.';
        options.onError?.(new Error(errorMsg));
      }
    },
  };

  const rzp = new window.Razorpay(razorpayOptions);

  // Handle payment failure event
  rzp.on('payment.failed', (response: any) => {
    const errorReason = response.error?.description || response.error?.reason || 'Payment failed';
    options.onError?.(new Error(errorReason));
  });

  // Open Checkout Modal
  rzp.open();
};
