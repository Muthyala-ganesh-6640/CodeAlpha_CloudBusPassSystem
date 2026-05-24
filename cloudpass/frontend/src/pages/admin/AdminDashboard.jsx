import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  FiUsers, FiTruck, FiBookmark, FiTag, FiDollarSign,
  FiCheckCircle, FiXCircle, FiActivity
} from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/helpers';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/admin/dashboard');
      setData(res.data);
    } catch (error) {
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Admin Dashboard">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" text="Loading analytics..." />
        </div>
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const recent = data?.recent || {};

  const monthlyData = (charts.monthlyBookings || []).map(m => ({
    month: MONTH_NAMES[(m._id?.month || 1) - 1],
    bookings: m.count,
    revenue: m.revenue,
  }));

  const statusData = (charts.bookingStatusDist || []).map(s => ({
    name: s._id?.charAt(0).toUpperCase() + s._id?.slice(1),
    value: s.count,
  }));

  return (
    <DashboardLayout title="Admin Dashboard" subtitle="System overview and analytics">
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Users" value={stats.totalUsers || 0} icon={FiUsers} color="blue" />
        <StatCard title="Active Buses" value={stats.totalBuses || 0} icon={FiTruck} color="green" />
        <StatCard title="Total Bookings" value={stats.totalBookings || 0} icon={FiBookmark} color="purple" />
        <StatCard title="Total Revenue" value={formatCurrency(stats.totalRevenue || 0)} icon={FiDollarSign} color="orange" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Confirmed" value={stats.confirmedBookings || 0} icon={FiCheckCircle} color="green" />
        <StatCard title="Cancelled" value={stats.cancelledBookings || 0} icon={FiXCircle} color="red" />
        <StatCard title="Active Tickets" value={stats.activeTickets || 0} icon={FiTag} color="cyan" />
        <StatCard title="Total Tickets" value={stats.totalTickets || 0} icon={FiActivity} color="purple" />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Monthly revenue */}
        <div className="lg:col-span-2 glass rounded-2xl p-5 border border-slate-700/50">
          <h3 className="text-base font-semibold text-white mb-4">Monthly Revenue & Bookings</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              <Bar dataKey="bookings" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Bookings" />
              <Bar dataKey="revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Revenue (₹)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status distribution */}
        <div className="glass rounded-2xl p-5 border border-slate-700/50">
          <h3 className="text-base font-semibold text-white mb-4">Booking Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData.length ? statusData : [{ name: 'No Data', value: 1 }]} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {(statusData.length ? statusData : [{ name: 'No Data', value: 1 }]).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top routes */}
      {charts.topRoutes?.length > 0 && (
        <div className="glass rounded-2xl p-5 border border-slate-700/50 mb-6">
          <h3 className="text-base font-semibold text-white mb-4">Top Routes</h3>
          <div className="space-y-3">
            {charts.topRoutes.map((route, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="text-slate-500 text-sm w-5">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-white font-medium">{route._id?.source} → {route._id?.destination}</span>
                    <span className="text-xs text-slate-400">{route.count} bookings · {formatCurrency(route.revenue)}</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(route.count / (charts.topRoutes[0]?.count || 1)) * 100}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="h-full rounded-full"
                      style={{ background: `linear-gradient(90deg, ${COLORS[i]}, ${COLORS[(i + 1) % COLORS.length]})` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent bookings */}
        <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden">
          <div className="p-4 border-b border-slate-700/50">
            <h3 className="text-sm font-semibold text-white">Recent Bookings</h3>
          </div>
          <div className="divide-y divide-slate-800">
            {(recent.bookings || []).map((b) => (
              <div key={b._id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium text-white">{b.source} → {b.destination}</p>
                  <p className="text-xs text-slate-400">{b.user?.name} · {b.bookingId}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-blue-400">{formatCurrency(b.totalFare)}</p>
                  <StatusBadge status={b.status} />
                </div>
              </div>
            ))}
            {!recent.bookings?.length && <p className="text-slate-500 text-sm p-4 text-center">No recent bookings</p>}
          </div>
        </div>

        {/* Recent users */}
        <div className="glass rounded-2xl border border-slate-700/50 overflow-hidden">
          <div className="p-4 border-b border-slate-700/50">
            <h3 className="text-sm font-semibold text-white">Recent Users</h3>
          </div>
          <div className="divide-y divide-slate-800">
            {(recent.users || []).map((u) => (
              <div key={u._id} className="flex items-center gap-3 p-4">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs">
                  {u.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{u.name}</p>
                  <p className="text-xs text-slate-400">{u.email}</p>
                </div>
                <span className="text-xs text-slate-500">{formatDate(u.createdAt)}</span>
              </div>
            ))}
            {!recent.users?.length && <p className="text-slate-500 text-sm p-4 text-center">No recent users</p>}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
