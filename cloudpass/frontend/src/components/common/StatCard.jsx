import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, color = 'blue', change, subtitle }) => {
  const colorMap = {
    blue: {
      bg: 'from-blue-500/20 to-blue-600/10',
      icon: 'text-blue-400 bg-blue-400/10',
      border: 'border-blue-500/20',
      text: 'text-blue-400',
    },
    green: {
      bg: 'from-green-500/20 to-green-600/10',
      icon: 'text-green-400 bg-green-400/10',
      border: 'border-green-500/20',
      text: 'text-green-400',
    },
    purple: {
      bg: 'from-purple-500/20 to-purple-600/10',
      icon: 'text-purple-400 bg-purple-400/10',
      border: 'border-purple-500/20',
      text: 'text-purple-400',
    },
    orange: {
      bg: 'from-orange-500/20 to-orange-600/10',
      icon: 'text-orange-400 bg-orange-400/10',
      border: 'border-orange-500/20',
      text: 'text-orange-400',
    },
    red: {
      bg: 'from-red-500/20 to-red-600/10',
      icon: 'text-red-400 bg-red-400/10',
      border: 'border-red-500/20',
      text: 'text-red-400',
    },
    cyan: {
      bg: 'from-cyan-500/20 to-cyan-600/10',
      icon: 'text-cyan-400 bg-cyan-400/10',
      border: 'border-cyan-500/20',
      text: 'text-cyan-400',
    },
  };

  const c = colorMap[color] || colorMap.blue;

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={`stat-card bg-gradient-to-br ${c.bg} border ${c.border}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
          <p className="text-2xl font-bold text-white mb-1">{value}</p>
          {subtitle && <p className="text-slate-500 text-xs">{subtitle}</p>}
          {change !== undefined && (
            <p className={`text-xs mt-1 ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% from last month
            </p>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${c.icon}`}>
            <Icon size={22} />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;
