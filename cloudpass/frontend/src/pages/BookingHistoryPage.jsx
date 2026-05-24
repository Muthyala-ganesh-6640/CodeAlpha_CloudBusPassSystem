import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiBookmark, FiSearch, FiFilter, FiX, FiCalendar, FiMapPin, FiUsers } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { formatDate, formatCurrency } from '../utils/helpers';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function BookingHistoryPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, [page, statusFilter]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (statusFilter) params.append('status', statusFilter);
      const { data } = await api.get(`/bookings/my?${params}`);
      setBookings(data.data || []);
      setTotalPages(data.pages || 1);
    } catch (error) {
      toast.error('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(bookingId);
    try {
      await api.put(`/bookings/${bookingId}/cancel`, { reason: 'Cancelled by user' });
      toast.success('Booking cancelled successfully.');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cancellation failed.');
    } finally {
      setCancelling(null);
    }
  };

  const filteredBookings = bookings.filter(b => {
    if (!search) return true;
    const s = search.toLowerCase();
    return b.bookingId?.toLowerCase().includes(s) ||
      b.source?.toLowerCase().includes(s) ||
      b.destination?.toLowerCase().includes(s);
  });

  return (
    <DashboardLayout title="Booking History" subtitle="All your past and upcoming bookings">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by booking ID, route..."
            className="input-field pl-9"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
              <FiX size={14} />
            </button>
          )}
        </div>
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="input-field sm:w-40"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <LoadingSpinner size="lg" text="Loading bookings..." />
        </div>
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          icon={FiBookmark}
          title="No bookings found"
          description="You haven't made any bookings yet. Start by searching for buses."
          action={{ label: 'Search Buses', onClick: () => navigate('/search') }}
        />
      ) : (
        <>
          <div className="space-y-3">
            {filteredBookings.map((booking, i) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass rounded-2xl border border-slate-700/50 hover:border-slate-600/50 transition-all overflow-hidden"
              >
                <div className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      {/* Route */}
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-base font-bold text-white">{booking.source} → {booking.destination}</h3>
                        <StatusBadge status={booking.status} />
                      </div>

                      {/* Details */}
                      <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <FiBookmark size={13} className="text-blue-400" />
                          <span className="font-mono text-xs">{booking.bookingId}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <FiCalendar size={13} />
                          {formatDate(booking.journeyDate)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <FiUsers size={13} />
                          {booking.passengers?.length} passenger(s)
                        </span>
                        {booking.bus && (
                          <span className="text-slate-500">{booking.bus.busName} · {booking.bus.busNumber}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-lg font-bold text-blue-400">{formatCurrency(booking.totalFare)}</p>
                        <StatusBadge status={booking.paymentStatus} />
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {booking.status === 'confirmed' && booking.ticket && (
                          <button
                            onClick={() => navigate('/my-tickets')}
                            className="text-xs px-3 py-1.5 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-all"
                          >
                            View Ticket
                          </button>
                        )}
                        {booking.status === 'pending' && (
                          <button
                            onClick={() => navigate('/payment', { state: { booking } })}
                            className="text-xs px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all"
                          >
                            Pay Now
                          </button>
                        )}
                        {['pending', 'confirmed'].includes(booking.status) && (
                          <button
                            onClick={() => cancelBooking(booking._id)}
                            disabled={cancelling === booking._id}
                            className="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all disabled:opacity-60"
                          >
                            {cancelling === booking._id ? '...' : 'Cancel'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 hover:border-slate-600 disabled:opacity-40 text-sm"
              >
                Previous
              </button>
              <span className="text-slate-400 text-sm">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 hover:border-slate-600 disabled:opacity-40 text-sm"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
