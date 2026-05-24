import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCreditCard, FiRefreshCw } from 'react-icons/fi';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { formatDate, formatCurrency } from '../utils/helpers';
import api from '../utils/api';
import toast from 'react-hot-toast';

const METHOD_ICONS = { card: '💳', upi: '📱', netbanking: '🏦', wallet: '👛', cash: '💵' };

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/payments/my');
      setPayments(data.data || []);
    } catch (error) {
      toast.error('Failed to load payments.');
    } finally {
      setLoading(false);
    }
  };

  const totalSpent = payments.filter(p => p.status === 'success').reduce((sum, p) => sum + p.amount, 0);

  return (
    <DashboardLayout title="Payment History" subtitle="Track all your transactions">
      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="glass rounded-xl p-4 border border-slate-700/50">
          <p className="text-xs text-slate-400 mb-1">Total Spent</p>
          <p className="text-2xl font-bold text-blue-400">{formatCurrency(totalSpent)}</p>
        </div>
        <div className="glass rounded-xl p-4 border border-slate-700/50">
          <p className="text-xs text-slate-400 mb-1">Successful</p>
          <p className="text-2xl font-bold text-green-400">{payments.filter(p => p.status === 'success').length}</p>
        </div>
        <div className="glass rounded-xl p-4 border border-slate-700/50">
          <p className="text-xs text-slate-400 mb-1">Failed</p>
          <p className="text-2xl font-bold text-red-400">{payments.filter(p => p.status === 'failed').length}</p>
        </div>
      </div>

      <div className="flex justify-end mb-4">
        <button onClick={fetchPayments} className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-all">
          <FiRefreshCw size={16} />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <LoadingSpinner size="lg" text="Loading payments..." />
        </div>
      ) : payments.length === 0 ? (
        <EmptyState icon={FiCreditCard} title="No payments yet" description="Your payment history will appear here after your first booking." />
      ) : (
        <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Payment ID</th>
                  <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Route</th>
                  <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Method</th>
                  <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Amount</th>
                  <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Status</th>
                  <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {payments.map((payment, i) => (
                  <motion.tr
                    key={payment._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <span className="text-xs font-mono text-slate-300">{payment.paymentId}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-slate-300">
                        {payment.booking?.source} → {payment.booking?.destination}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-slate-300">
                        {METHOD_ICONS[payment.method]} {payment.method?.toUpperCase()}
                        {payment.cardLast4 && <span className="text-slate-500 ml-1">••{payment.cardLast4}</span>}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-sm font-bold ${payment.status === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                        {formatCurrency(payment.amount)}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs text-slate-400">{formatDate(payment.createdAt)}</span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
