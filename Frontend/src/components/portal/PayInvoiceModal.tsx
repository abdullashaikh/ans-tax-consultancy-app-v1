import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
  FileText,
  Eye,
} from 'lucide-react';
import { initiateRazorpayCheckout } from '../../utils/razorpay';
import { useToast } from '../../context/ToastContext';
import { useClientAuth } from '../../context/ClientAuthContext';
import { TaxInvoiceModal } from './TaxInvoiceModal';
import { ClientInvoice } from '../../types';
import { analytics } from '../../utils/analytics';

interface PayInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess?: () => void;
  defaultApplicationId?: number;
  defaultAmount?: number;
  applications?: { id: number; applicationNumber: string; serviceName?: string; title?: string }[];
}

export const PayInvoiceModal: React.FC<PayInvoiceModalProps> = ({
  isOpen,
  onClose,
  onPaymentSuccess,
  defaultApplicationId,
  defaultAmount = 1499,
  applications = [],
}) => {
  const { user } = useClientAuth();
  const { showSuccess, showError } = useToast();

  const [amount, setAmount] = useState<number>(defaultAmount);
  const [applicationId, setApplicationId] = useState<number | undefined>(defaultApplicationId);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Success screen state with generated invoice
  const [completedInvoice, setCompletedInvoice] = useState<ClientInvoice | null>(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState<boolean>(false);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isProcessing) {
        handleCloseAll();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isProcessing]);

  if (!isOpen) return null;

  const totalAmount = Number(amount || 0);
  const taxableAmount = Math.round((totalAmount / 1.18) * 100) / 100;
  const gstAmount = Math.round((totalAmount - taxableAmount) * 100) / 100;

  const selectedApp = applications.find((a) => a.id === applicationId);

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!amount || amount < 1) {
      setErrorMessage('Please enter a valid amount (minimum ₹1 / 100 paise).');
      return;
    }

    try {
      setIsProcessing(true);

      // Standardized conversion event: checkout_start (Zero PII)
      analytics.checkoutStart({
        amount: Number(amount),
        currency: 'INR',
        serviceName: selectedApp?.serviceName || selectedApp?.title || 'Tax Advisory & Compliance Engagement',
      });

      await initiateRazorpayCheckout({
        amount: Number(amount),
        currency: 'INR',
        applicationId: applicationId ? Number(applicationId) : undefined,
        prefill: {
          name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : undefined,
          email: user?.email,
          contact: user?.phone,
        },
        notes: {
          client_name: user?.firstName || '',
          service_description: selectedApp?.serviceName || selectedApp?.title || 'Tax Advisory & Compliance Engagement',
        },
        onSuccess: (verifyResult) => {
          setIsProcessing(false);
          showSuccess(`Payment verified successfully! Payment ID: ${verifyResult.payment_id}`);

          const invoiceData: ClientInvoice = {
            id: verifyResult.invoice?.id || Date.now(),
            publicId: verifyResult.invoice?.publicId || String(verifyResult.order_id),
            paymentReference: verifyResult.invoice?.invoiceNumber || `ANS-INV-${verifyResult.payment_id.slice(-6).toUpperCase()}`,
            amount: totalAmount,
            currency: 'INR',
            status: 'SUCCESS',
            paymentGateway: 'RAZORPAY',
            gatewayTransactionId: verifyResult.payment_id,
            paymentMethod: 'RAZORPAY',
            applicationNumber: selectedApp?.applicationNumber,
            serviceName: selectedApp?.serviceName || selectedApp?.title || 'Tax Advisory & Filing Services',
            clientName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Client',
            clientEmail: user?.email,
            clientPhone: user?.phone,
            paidAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
          };

          // Standardized conversion event: payment_complete (Zero PII)
          analytics.paymentComplete({
            amount: totalAmount,
            currency: 'INR',
            invoiceNumber: invoiceData.paymentReference,
          });

          setCompletedInvoice(invoiceData);
          onPaymentSuccess?.();
        },
        onError: (err) => {
          setIsProcessing(false);
          const msg = typeof err === 'string' ? err : err.message || 'Payment failed or cancelled';
          setErrorMessage(msg);
          showError(msg);
        },
        onDismiss: () => {
          setIsProcessing(false);
        },
      });
    } catch (err: any) {
      setIsProcessing(false);
      const msg = err.message || 'Unable to open Razorpay payment checkout.';
      setErrorMessage(msg);
      showError(msg);
    }
  };

  const handleCloseAll = () => {
    setCompletedInvoice(null);
    onClose();
  };

  return (
    <>
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget && !isProcessing) handleCloseAll();
        }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in"
      >
        <div className="bg-white w-full max-w-lg max-h-[90vh] rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
          {/* Header Bar */}
          <div className="px-5 py-3.5 bg-gradient-to-r from-[#0c1833] via-[#162750] to-[#0c1833] text-white flex items-center justify-between shrink-0 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-100">
                  {completedInvoice ? 'Payment Verified & Settled' : 'Pay Professional Tax Fees'}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {completedInvoice ? 'Official Tax Invoice Generated' : 'Razorpay 256-Bit Encrypted Checkout'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCloseAll}
              disabled={isProcessing}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors cursor-pointer disabled:opacity-50 shadow-sm"
              title="Close payment window"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>

          {/* Success Screen with Invoice Details */}
          {completedInvoice ? (
            <div className="p-5 sm:p-6 space-y-4 text-xs text-slate-700 overflow-y-auto">
              <div className="text-center py-1">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="text-base font-bold text-slate-950">Payment Successful!</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your tax invoice has been generated and settled successfully.
                </p>
              </div>

              {/* Generated Invoice Snapshot Card */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-slate-600">
                  <span className="font-semibold text-slate-500">Invoice Number:</span>
                  <strong className="font-mono text-slate-900">{completedInvoice.paymentReference}</strong>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Payment Gateway Ref:</span>
                  <span className="font-mono text-[11px] text-slate-800">{completedInvoice.gatewayTransactionId}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Taxable Value (Excl. GST):</span>
                  <span className="font-mono font-semibold text-slate-800">₹ {taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>GST Total (18%):</span>
                  <span className="font-mono text-slate-800">₹ {gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-950">
                  <span>Total Amount Paid:</span>
                  <span className="font-mono text-base text-emerald-600">₹ {totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsInvoiceModalOpen(true)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Full Tax Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseAll}
                  className="py-2.5 px-5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs transition-colors cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            /* Checkout & Invoice Breakdown Form */
            <form onSubmit={handleProceedToPayment} className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto">
              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-start gap-2 text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Linked Application Selection */}
              {applications.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Linked Tax Application
                  </label>
                  <select
                    value={applicationId || ''}
                    onChange={(e) => setApplicationId(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="">General Consultation / Standalone Invoice</option>
                    {applications.map((app) => (
                      <option key={app.id} value={app.id}>
                        {app.applicationNumber} — {app.serviceName || app.title || 'Tax Service'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Amount input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Payment Amount (INR ₹) <span className="text-rose-500">*</span>
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 font-bold text-sm">
                    ₹
                  </div>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    placeholder="1499"
                    className="block w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Preset Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500 mr-1">Quick Select:</span>
                {[499, 999, 1499, 2999, 4999].map((preset) => (
                  <button
                    type="button"
                    key={preset}
                    onClick={() => setAmount(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      amount === preset
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    ₹{preset.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>

              {/* Live Invoice Details Preview Box */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-amber-600" />
                    <span>Invoice Breakdown (Taxable + GST)</span>
                  </span>
                  <span>SAC: 998231</span>
                </div>
                <div className="space-y-1 text-[11px] pt-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Taxable Value (Base Fees):</span>
                    <span className="font-mono font-semibold text-slate-800">₹ {taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST (9%) + SGST (9%):</span>
                    <span className="font-mono text-slate-800">₹ {gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200 font-bold text-slate-950">
                    <span>Total Net Payable:</span>
                    <span className="font-mono text-amber-600">₹ {totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              {/* Trust badge */}
              <div className="p-3 bg-emerald-50/60 border border-emerald-200/80 rounded-xl flex items-center gap-2.5 text-emerald-800">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="text-[11px]">
                  <p className="font-bold">256-Bit Encrypted Razorpay Checkout</p>
                  <p className="text-emerald-700/80">Supports UPI, NetBanking, Credit/Debit Cards &amp; Wallets</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCloseAll}
                  disabled={isProcessing}
                  className="py-3 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing || !amount || amount < 1}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isProcessing ? (
                    <span>Connecting to Razorpay...</span>
                  ) : (
                    <>
                      <span>Pay ₹{totalAmount.toLocaleString('en-IN')} with Razorpay</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Tax Invoice Modal for Print / Download */}
      <TaxInvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        invoice={completedInvoice}
      />
    </>
  );
};
