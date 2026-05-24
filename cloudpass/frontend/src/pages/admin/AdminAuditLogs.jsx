import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiFileText, FiRefreshCw, FiFilter } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDateTime } from '../../utils/helpers';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const SEVERITY_COLORS = {
  low: 'text-slate-400 bg-slate-400/10',
  medium: 'text-yellow-400 bg-yellow-400/10',
  high: 'text-orange-400 bg-orange-400/10',
  critical: 'text-red-400 bg-red-400/10',
};

const STATUS_COLORS = {
  success: 'text-green-400',
  failure: 'text-red-400',
  warning: 'text-yellow-400',
};

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ resource: '', severity: '' });

  useEffect(() => { fetchLogs(); }, [page, filters]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (filters.resource) params.append('resource', filters.resource);
      if (filters.severity) params.append('severity', filters.severity);
      const { data } = await api.get(`/admin/audit-logs?${params}`);
      setLogs(data.data || []);
      setTotalPages(data.pages || 1);
    } catch (error) {
      toast.error('Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Audit Logs" subtitle="System activity and security events">
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <select value={filters.resource} onChange={e => setFilters({ ...filters, resource: e.target.value })} className="input-field sm:w-40">
          <option value="">All Resources</option>
          {['User', 'Bus', 'Booking', 'Ticket', 'Payment', 'System'].map(r => <option key={r}>{r}</option>)}
        </select>
        <select value={filters.severity} onChange={e => setFilters({ ...filters, severity: e.target.value })} className="input-field sm:w-36">
          <option value="">All Severity</option>
          {['low', 'medium', 'high', 'critical'].map(s => <option key={s}>{s}</option>)}
        </select>
        <button onClick={fetchLogs} className="p-2.5 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-all">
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
                  {['Timestamp', 'User', 'Action', 'Resource', 'Status', 'Severity', 'IP'].map(h => (
                    <th key={h} className="text-left text-xs text-slate-400 font-medium px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {logs.map((log, i) => (
                  <motion.tr key={log._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3"><span className="text-xs text-slate-400 whitespace-nowrap">{formatDateTime(log.createdAt)}</span></td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-slate-300">{log.user?.name || 'System'}</p>
                      <p className="text-xs text-slate-500">{log.user?.email || ''}</p>
                    </td>
                    <td className="px-4 py-3"><span className="text-xs font-mono text-blue-400">{log.action}</span></td>
                    <td className="px-4 py-3"><span className="text-xs text-slate-300">{log.resource}</span></td>
                    <td className="px-4 py-3"><span className={`text-xs font-medium ${STATUS_COLORS[log.status] || 'text-slate-400'}`}>{log.status}</span></td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${SEVERITY_COLORS[log.severity] || 'text-slate-400 bg-slate-400/10'}`}>
                        {log.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3"><span className="text-xs text-slate-500 font-mono">{log.ipAddress || '—'}</span></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {logs.length === 0 && <p className="text-slate-500 text-sm p-8 text-center">No audit logs found.</p>}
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
