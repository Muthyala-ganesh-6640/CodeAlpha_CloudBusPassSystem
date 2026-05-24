import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiTag, FiSearch, FiRefreshCw } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/helpers';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => { fetchTickets(); }, [page]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/tickets?page=${page}&limit=10`);
      setTickets(data.data || []);
      setTotalPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch (error) {
      toast.error('Failed to load tickets.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="All Tickets" subtitle={`${total} total tickets`}>
      <div className="flex justify-end mb-4">
        <button onClick={fetchTickets} className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-all">
          <FiRefreshCw size={16} />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  {['Ticket ID', 'User', 'Bus', 'Type', 'Valid From', 'Valid Until', 'Status', 'Downloads'].map(h => (
                    <th key={h} className="text-left text-xs text-slate-400 font-medium px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {tickets.map((t, i) => (
                  <motion.tr key={t._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3"><span className="text-xs font-mono text-blue-400">{t.ticketId}</span></td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-white">{t.user?.name}</p>
                      <p className="text-xs text-slate-400">{t.user?.email}</p>
                    </td>
                    <td className="px-4 py-3"><span className="text-sm text-slate-300">{t.bus?.busName}</span></td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${t.isPass ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                        {t.isPass ? `${t.passType} pass` : 'ticket'}
                      </span>
                    </td>
                    <td className="px-4 py-3"><span className="text-xs text-slate-400">{formatDate(t.validFrom)}</span></td>
                    <td className="px-4 py-3"><span className="text-xs text-slate-400">{formatDate(t.validUntil)}</span></td>
                    <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                    <td className="px-4 py-3"><span className="text-sm text-slate-300">{t.downloadCount}</span></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {tickets.length === 0 && <p className="text-slate-500 text-sm p-8 text-center">No tickets found.</p>}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 disabled:opacity-40 text-sm">Previous</button>
          <span className="text-slate-400 text-sm">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 disabled:opacity-40 text-sm">Next</button>
        </div>
      )}
    </DashboardLayout>
  );
}
