import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCreditCard, FiRefreshCw } from 'react-icons/fi';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatCurrency } from '../../utils/helpers';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b', '#8b5cf6'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => { fetchData(); }, [page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [paymentsRes, summaryRes] = await Promise.all([
        api.get(`/payments?page=${page}&limit=10`),
        api.get('/payments/summary'),
      ]);
      setPayments(paymentsRes.data.data || []);
      setTotalPages(paymentsRes.data.pages || 1);
      setSummary(summaryRes.data.data);
    } catch (error) {
      toast.error('Failed to load payment data.');
    } finally {
      setLoading(false);
    }
  };

  const statusData = (summary?.summary || []).map(s => ({ name: s._id, value: s.count, amount: s.totalAmount }));
  const methodData = (summary?.methodBreakdown || []).map(m => ({ name: m._id, count: m.count, amount: m.totalAmount }));
  const monthlyData = (summary?.monthlyRevenue || []).map(m => ({
    month: MONTH_NAMES[(m._id?.month || 1) - 1],
    revenue: m.revenue,
    count: m.count,
  }));

  return (
    <DashboardLayout title="Payment Analytics" subtitle="Revenue and transaction overview">
      {loading ? (
        <div className="flex items-center justify-center h-48"><LoadingSpinner size="lg" /></div>
      ) : (
        <>
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="glass rounded-2xl p-5 border border-slate-700/50">
              <h3 className="text-sm font-semibold text-white mb-4">Payment Status</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={statusData.length ? statusData : [{ name: 'No Data', value: 1 }]} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {(statusData.length ? statusData : [{ name: 'No Data', value: 1 }]).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                  <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="glass rounded-2xl p-5 border border-slate-700/50">
              <h3 className="text-sm font-semibold text-white mb-4">Payment Methods</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={methodData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="glass rounded-2xl p-5 border border-slate-700/50">
              <h3 className="text-sm font-semibold text-white mb-4">Monthly Revenue</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                  <Bar dataKey="revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Payments table */}
          <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
              <h3 className="text-sm font-semibold text-white">All Transactions</h3>
              <button onClick={fetchData} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
                <FiRefreshCw size={14} />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700/50">
                    {['Payment ID', 'User', 'Route', 'Method', 'Amount', 'Status', 'Date'].map(h => (
                      <th key={h} className="text-left text-xs text-slate-400 font-medium px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {payments.map((p, i) => (
                    <motion.tr key={p._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3"><span className="text-xs font-mono text-slate-300">{p.paymentId}</span></td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-white">{p.user?.name}</p>
                        <p className="text-xs text-slate-400">{p.user?.email}</p>
                      </td>
                      <td className="px-4 py-3"><span className="text-sm text-slate-300">{p.booking?.source} → {p.booking?.destination}</span></td>
                      <td className="px-4 py-3"><span className="text-sm text-slate-300 uppercase">{p.method}</span></td>
                      <td className="px-4 py-3"><span className={`text-sm font-bold ${p.status === 'success' ? 'text-green-400' : 'text-red-400'}`}>{formatCurrency(p.amount)}</span></td>
                      <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                      <td className="px-4 py-3"><span className="text-xs text-slate-400">{formatDate(p.createdAt)}</span></td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            {payments.length === 0 && <p className="text-slate-500 text-sm p-8 text-center">No payments found.</p>}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 disabled:opacity-40 text-sm">Previous</button>
              <span className="text-slate-400 text-sm">Page {page} of {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 disabled:opacity-40 text-sm">Next</button>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
