import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiTag, FiDownload, FiCalendar, FiClock, FiMapPin,
  FiRefreshCw, FiPlus, FiArrowRight
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { formatDate, formatCurrency, getPassDuration } from '../utils/helpers';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function MyTicketsPage() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [downloading, setDownloading] = useState(null);
  const [showPassModal, setShowPassModal] = useState(false);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tickets/my');
      setTickets(data.data || []);
    } catch (error) {
      toast.error('Failed to load tickets.');
    } finally {
      setLoading(false);
    }
  };

  const downloadTicket = async (ticketId) => {
    setDownloading(ticketId);
    try {
      const response = await api.get(`/tickets/${ticketId}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ticket-${ticketId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Ticket downloaded!');
    } catch (error) {
      toast.error('Download failed. Please try again.');
    } finally {
      setDownloading(null);
    }
  };

  const filteredTickets = tickets.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'passes') return t.isPass;
    if (filter === 'tickets') return !t.isPass;
    return t.status === filter;
  });

  const isExpiringSoon = (validUntil) => {
    const diff = new Date(validUntil) - new Date();
    return diff > 0 && diff < 3 * 24 * 60 * 60 * 1000; // 3 days
  };

  return (
    <DashboardLayout title="My Tickets & Passes" subtitle="Manage your digital tickets and bus passes">
      {/* Header actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {['all', 'active', 'passes', 'tickets', 'expired'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                filter === f ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-slate-400 hover:text-white border border-slate-700 hover:border-slate-600'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={fetchTickets} className="p-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-all">
            <FiRefreshCw size={16} />
          </button>
          <button onClick={() => navigate('/search')} className="btn-primary flex items-center gap-2 text-sm">
            <FiPlus size={14} /> New Booking
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <LoadingSpinner size="lg" text="Loading tickets..." />
        </div>
      ) : filteredTickets.length === 0 ? (
        <EmptyState
          icon={FiTag}
          title="No tickets found"
          description="Book a bus ticket or generate a bus pass to see it here."
          action={{ label: 'Book a Ticket', onClick: () => navigate('/search') }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredTickets.map((ticket, i) => (
            <motion.div
              key={ticket._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="ticket-card"
            >
              {/* Expiring soon banner */}
              {isExpiringSoon(ticket.validUntil) && ticket.status === 'active' && (
                <div className="bg-yellow-500/10 border-b border-yellow-500/20 px-4 py-2 flex items-center gap-2">
                  <FiClock size={13} className="text-yellow-400" />
                  <span className="text-xs text-yellow-400 font-medium">Expiring soon!</span>
                </div>
              )}

              <div className="p-5">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ticket.isPass ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                        {ticket.isPass ? `${ticket.passType?.toUpperCase()} PASS` : 'E-TICKET'}
                      </span>
                      <StatusBadge status={ticket.status} />
                    </div>
                    <p className="text-xs text-slate-500 font-mono">{ticket.ticketId}</p>
                  </div>
                  {ticket.qrCode && (
                    <img src={ticket.qrCode} alt="QR Code" className="w-14 h-14 rounded-lg border border-slate-700" />
                  )}
                </div>

                {/* Route */}
                <div className="flex items-center gap-3 mb-4">
                  <div>
                    <p className="text-lg font-bold text-white">{ticket.booking?.source || ticket.bus?.source}</p>
                  </div>
                  <div className="flex-1 flex items-center gap-1">
                    <div className="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-purple-500/50" />
                    <FiArrowRight size={12} className="text-slate-400" />
                    <div className="flex-1 h-px bg-gradient-to-r from-purple-500/50 to-blue-500/50" />
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-white">{ticket.booking?.destination || ticket.bus?.destination}</p>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500 mb-0.5">Bus</p>
                    <p className="text-slate-300 font-medium">{ticket.bus?.busName || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-0.5">{ticket.isPass ? 'Pass Type' : 'Journey Date'}</p>
                    <p className="text-slate-300 font-medium">
                      {ticket.isPass ? getPassDuration(ticket.passType) : formatDate(ticket.booking?.journeyDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-0.5">Valid From</p>
                    <p className="text-slate-300 font-medium">{formatDate(ticket.validFrom)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-0.5">Valid Until</p>
                    <p className={`font-medium ${ticket.status === 'expired' ? 'text-red-400' : 'text-green-400'}`}>
                      {formatDate(ticket.validUntil)}
                    </p>
                  </div>
                </div>

                {/* Passengers */}
                {ticket.booking?.passengers?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-slate-500 mb-1.5">Passengers</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ticket.booking.passengers.map((p, pi) => (
                        <span key={pi} className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                          {p.name} · {p.seatNumber}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-3 border-t border-slate-700/50">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => downloadTicket(ticket._id)}
                    disabled={downloading === ticket._id}
                    className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all text-sm font-medium disabled:opacity-60"
                  >
                    {downloading === ticket._id ? (
                      <div className="w-4 h-4 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                    ) : (
                      <FiDownload size={14} />
                    )}
                    Download PDF
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
