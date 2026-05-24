import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  FiBookmark, FiTag, FiCreditCard, FiSearch, FiArrowRight,
  FiCheckCircle
} from 'react-icons/fi';
import DashboardLayout from '../components/layout/DashboardLayout';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { formatCurrency, formatDate } from '../utils/helpers';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsRes, ticketsRes, paymentsRes] = await Promise.all([
          api.get('/bookings/my?limit=5'),
          api.get('/tickets/my'),
          api.get('/payments/my'),
        ]);

        const bookings = bookingsRes.data.data || [];
        const tickets = ticketsRes.data.data || [];
        const payments = paymentsRes.data.data || [];

        const totalRevenue = payments.filter(p => p.status === 'success').reduce((sum, p) => sum + p.amount, 0);
        const activeTickets = tickets.filter(t => t.status === 'active').length;

        setStats({
          totalBookings: bookingsRes.data.total || 0,
          activeTickets,
          totalSpent: totalRevenue,
          confirmedBookings: bookings.filter(b => b.status === 'confirmed').length,
        });
        setRecentBookings(bookings.slice(0, 5));
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Mock chart data
  const chartData = [
    { month: 'Jan', bookings: 2, spent: 1200 },
    { month: 'Feb', bookings: 3, spent: 1800 },
    { month: 'Mar', bookings: 1, spent: 600 },
    { month: 'Apr', bookings: 4, spent: 2400 },
    { month: 'May', bookings: 2, spent: 1400 },
    { month: 'Jun', bookings: 5, spent: 3200 },
  ];

  const pieData = [
    { name: 'Confirmed', value: stats?.confirmedBookings || 3 },
    { name: 'Pending', value: 1 },
    { name: 'Cancelled', value: 1 },
  ];

  if (loading) {
    return (
      <DashboardLayout title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" text="Loading dashboard..." />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Dashboard" subtitle={`Welcome back, ${user?.name?.split(' ')[0]}!`}>
      {/* Quick actions */}
      <div className="mb-6">
        <Link to="/search">
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="glass rounded-2xl p-5 border border-blue-500/20 bg-gradient-to-r from-blue-500/10 to-purple-500/10 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <FiSearch size={22} className="text-blue-400" />
              </div>
              <div>
                <p className="font-semibold text-white">Search & Book Buses</p>
                <p className="text-sm text-slate-400">Find available buses for your journey</p>
              </div>
            </div>
            <FiArrowRight size={20} className="text-blue-400" />
          </motion.div>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Bookings" value={stats?.totalBookings || 0} icon={FiBookmark} color="blue" />
        <StatCard title="Active Passes" value={stats?.activeTickets || 0} icon={FiTag} color="green" />
        <StatCard title="Total Spent" value={formatCurrency(stats?.totalSpent || 0)} icon={FiCreditCard} color="purple" />
        <StatCard title="Confirmed" value={stats?.confirmedBookings || 0} icon={FiCheckCircle} color="cyan" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Area chart */}
        <div className="lg:col-span-2 glass rounded-2xl p-5 border border-slate-700/50">
          <h3 className="text-base font-semibold text-white mb-4">Booking Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
              />
              <Area type="monotone" dataKey="bookings" stroke="#3b82f6" fill="url(#colorBookings)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="glass rounded-2xl p-5 border border-slate-700/50">
          <h3 className="text-base font-semibold text-white mb-4">Booking Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent bookings */}
      <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-700/50">
          <h3 className="text-base font-semibold text-white">Recent Bookings</h3>
          <Link to="/bookings" className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1">
            View all <FiArrowRight size={14} />
          </Link>
        </div>
        {recentBookings.length === 0 ? (
          <div className="p-8 text-center">
            <FiBookmark size={32} className="text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No bookings yet.</p>
            <Link to="/search" className="text-blue-400 text-sm hover:text-blue-300 mt-2 inline-block">Book your first trip →</Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {recentBookings.map((booking) => (
              <div key={booking._id} className="flex items-center justify-between p-4 hover:bg-slate-800/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <FiBookmark size={16} className="text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{booking.source} → {booking.destination}</p>
                    <p className="text-xs text-slate-400">{booking.bookingId} · {formatDate(booking.journeyDate)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-blue-400">{formatCurrency(booking.totalFare)}</span>
                  <StatusBadge status={booking.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
