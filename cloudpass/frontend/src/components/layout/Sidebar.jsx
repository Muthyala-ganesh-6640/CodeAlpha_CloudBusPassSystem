import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHome, FiSearch, FiBookmark, FiCreditCard, FiClock,
  FiLogOut, FiX, FiShield, FiUsers, FiTruck, FiBarChart2,
  FiFileText, FiTag
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/helpers';

const userLinks = [
  { to: '/dashboard', icon: FiHome, label: 'Dashboard' },
  { to: '/search', icon: FiSearch, label: 'Search Buses' },
  { to: '/my-tickets', icon: FiTag, label: 'My Tickets' },
  { to: '/bookings', icon: FiBookmark, label: 'My Bookings' },
  { to: '/payments', icon: FiCreditCard, label: 'Payments' },
  { to: '/history', icon: FiClock, label: 'History' },
];

const adminLinks = [
  { to: '/admin', icon: FiBarChart2, label: 'Admin Dashboard' },
  { to: '/admin/buses', icon: FiTruck, label: 'Manage Buses' },
  { to: '/admin/bookings', icon: FiBookmark, label: 'All Bookings' },
  { to: '/admin/users', icon: FiUsers, label: 'Users' },
  { to: '/admin/tickets', icon: FiTag, label: 'Tickets' },
  { to: '/admin/payments', icon: FiCreditCard, label: 'Payments' },
  { to: '/admin/audit-logs', icon: FiFileText, label: 'Audit Logs' },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';
  const links = isAdmin ? adminLinks : userLinks;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : '-100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 z-50 flex flex-col lg:translate-x-0 lg:static lg:z-auto"
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <FiTruck size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold gradient-text">CloudPass</h1>
              <p className="text-xs text-slate-500">Bus Pass System</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white p-1">
            <FiX size={20} />
          </button>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
              {getInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
            {isAdmin && (
              <span className="flex items-center gap-1 text-xs text-purple-400 bg-purple-400/10 px-2 py-0.5 rounded-full">
                <FiShield size={10} /> Admin
              </span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {isAdmin && (
            <p className="text-xs text-slate-500 uppercase tracking-wider px-3 py-2 font-semibold">Admin Panel</p>
          )}
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard' || to === '/admin'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div className="border-t border-slate-800 my-2" />
              <p className="text-xs text-slate-500 uppercase tracking-wider px-3 py-2 font-semibold">User Area</p>
              {userLinks.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={`user-${to}`}
                  to={to}
                  end={to === '/dashboard'}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={onClose}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-400/10"
          >
            <FiLogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
