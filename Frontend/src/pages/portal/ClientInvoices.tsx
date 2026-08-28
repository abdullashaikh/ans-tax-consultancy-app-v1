import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Eye,
} from 'lucide-react';
import { paymentsApi } from '../../api/payments.api';
import { applicationsApi } from '../../api/applications.api';
import { ClientInvoice, ClientApplication } from '../../types';
import { PayInvoiceModal } from '../../components/portal/PayInvoiceModal';
import { TaxInvoiceModal } from '../../components/portal/TaxInvoiceModal';
import { initiateRazorpayCheckout } from '../../utils/razorpay';
import { useToast } from '../../context/ToastContext';
import { useClientAuth } from '../../context/ClientAuthContext';

export const ClientInvoices: React.FC = () => {
  const { user } = useClientAuth();
  const { showSuccess, showError } = useToast();

  const [invoices, setInvoices] = useState<ClientInvoice[]>([]);
  const [applications, setApplications] = useState<ClientApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payingInvoiceId, setPayingInvoiceId] = useState<number | null>(null);
  const [selectedInvoiceForModal, setSelectedInvoiceForModal] = useState<ClientInvoice | null>(null);

  const loadInvoicesAndApps = async () => {
    try {
      setLoading(true);
      const [invRes, appRes] = await Promise.all([
        paymentsApi.listMyInvoices().catch(() => ({ success: false, data: [] })),
        applicationsApi.listMyApplications().catch(() => ({ success: false, data: [] })),
      ]);

      if (invRes.success && invRes.data) {
        setInvoices(invRes.data);
      }
      if (appRes.success && appRes.data) {
        setApplications(appRes.data);
      }
    } catch (err) {
      console.error('Failed to load invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoicesAndApps();
  }, []);

  const handlePayPendingInvoice = async (invoice: ClientInvoice) => {
    try {
      setPayingInvoiceId(invoice.id);
      await initiateRazorpayCheckout({
        amount: Number(invoice.amount),
        currency: invoice.currency || 'INR',
        receipt: invoice.paymentReference,
        notes: {
          invoice_id: String(invoice.id),
          payment_reference: invoice.paymentReference,
        },
        prefill: {
          name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : undefined,
          email: user?.email,
          contact: user?.phone,
        },
        onSuccess: (verifyResult) => {
          setPayingInvoiceId(null);
          showSuccess(`Payment verified! Reference: ${verifyResult.payment_id}`);
          loadInvoicesAndApps();
        },
        onError: (err) => {
          setPayingInvoiceId(null);
          const msg = typeof err === 'string' ? err : err.message || 'Payment cancelled';
          showError(msg);
        },
        onDismiss: () => {
          setPayingInvoiceId(null);
        },
      });
    } catch (err: any) {
      setPayingInvoiceId(null);
      showError(err.message || 'Failed to initiate checkout');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Pay Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Invoices & Payment History</h1>
          <p className="text-xs text-slate-500 mt-1">
            Settled transactions, invoice reference numbers, and Razorpay payment receipts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadInvoicesAndApps}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors shadow-sm cursor-pointer"
            title="Refresh Invoices"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setIsPayModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>Make a Payment</span>
          </button>
        </div>
      </div>

      {/* Razorpay Banner Info */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-slate-100">Official Razorpay Standard Payment Gateway</h3>
            <p className="text-[11px] text-slate-400">
              Direct checkout with Instant UPI, Cards, NetBanking, and automated verified receipts.
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsPayModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shrink-0 cursor-pointer"
        >
          <span>Pay Consultation Fee</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Invoice / Payment Ref</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Gateway &amp; Method</th>
                <th className="py-3.5 px-4">Transaction ID</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="inline-flex items-center gap-2 font-semibold">
                      <RefreshCw className="w-4 h-4 animate-spin text-amber-500" />
                      <span>Loading invoices...</span>
                    </div>
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <CreditCard className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-600">No payment transactions recorded yet.</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Click "Make a Payment" above to pay your consultancy or tax service fee.
                    </p>
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const isSuccess = inv.status === 'SUCCESS';
                  const isPending = inv.status === 'CREATED' || inv.status === 'PENDING';

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        <div className="flex items-center gap-1.5">
                          <span className="text-amber-600 font-semibold">#</span>
                          <span>
                            {inv.paymentReference ||
                              (inv as any).payment_reference ||
                              (inv as any).invoiceNumber ||
                              (inv as any).invoice_number ||
                              `ANS-INV-${inv.id}`}
                          </span>
                        </div>
                        {(inv.applicationNumber || (inv as any).application_number) && (
                          <div className="text-[10px] text-slate-400 font-sans font-normal mt-0.5">
                            App: {inv.applicationNumber || (inv as any).application_number}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        ₹ {Number(inv.amount || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <span className="font-semibold text-slate-800">
                          {inv.paymentGateway || (inv as any).payment_gateway || 'RAZORPAY'}
                        </span>{' '}
                        {(inv.paymentMethod || (inv as any).payment_method) && (
                          <span className="text-[10px] text-slate-400">
                            ({inv.paymentMethod || (inv as any).payment_method})
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                        {(inv as any).gatewayTransactionId || (inv as any).gateway_transaction_id || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {new Date(
                          inv.paidAt ||
                            (inv as any).paid_at ||
                            inv.createdAt ||
                            (inv as any).created_at ||
                            Date.now()
                        ).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                            isSuccess
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {isPending ? (
                          <button
                            type="button"
                            onClick={() => handlePayPendingInvoice(inv)}
                            disabled={payingInvoiceId === inv.id}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span>{payingInvoiceId === inv.id ? 'Opening...' : 'Pay Now'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ) : isSuccess ? (
                          <div className="inline-flex items-center gap-2 justify-end">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Paid</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedInvoiceForModal(inv)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:border-amber-400 bg-white hover:bg-amber-50 text-slate-800 font-bold text-[11px] transition-colors cursor-pointer shadow-sm"
                              title="View and download tax invoice receipt"
                            >
                              <Eye className="w-3 h-3 text-amber-600" />
                              <span>View Invoice</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pay Invoice Modal */}
      <PayInvoiceModal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        onPaymentSuccess={loadInvoicesAndApps}
        applications={applications.map((a) => ({
          id: a.id,
          applicationNumber:
            a.applicationNumber || a.referenceNumber || a.application_number || `APP-${a.id}`,
          serviceName: a.serviceName,
          title: a.title,
        }))}
      />

      {/* View Official Tax Invoice Receipt Modal */}
      <TaxInvoiceModal
        isOpen={Boolean(selectedInvoiceForModal)}
        onClose={() => setSelectedInvoiceForModal(null)}
        invoice={selectedInvoiceForModal}
      />
    </div>
  );
};
