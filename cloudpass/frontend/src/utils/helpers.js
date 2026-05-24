export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getStatusColor = (status) => {
  const colors = {
    confirmed: 'text-green-400 bg-green-400/10 border-green-400/20',
    pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    cancelled: 'text-red-400 bg-red-400/10 border-red-400/20',
    completed: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    active: 'text-green-400 bg-green-400/10 border-green-400/20',
    expired: 'text-gray-400 bg-gray-400/10 border-gray-400/20',
    used: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    success: 'text-green-400 bg-green-400/10 border-green-400/20',
    failed: 'text-red-400 bg-red-400/10 border-red-400/20',
    paid: 'text-green-400 bg-green-400/10 border-green-400/20',
    refunded: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  };
  return colors[status] || 'text-gray-400 bg-gray-400/10 border-gray-400/20';
};

export const getBusTypeColor = (type) => {
  const colors = {
    'Volvo': 'text-purple-400 bg-purple-400/10',
    'AC': 'text-blue-400 bg-blue-400/10',
    'Non-AC': 'text-gray-400 bg-gray-400/10',
    'Sleeper': 'text-indigo-400 bg-indigo-400/10',
    'Semi-Sleeper': 'text-cyan-400 bg-cyan-400/10',
    'Mini': 'text-orange-400 bg-orange-400/10',
  };
  return colors[type] || 'text-gray-400 bg-gray-400/10';
};

export const generateSeatNumbers = (count, total = 40) => {
  const seats = [];
  for (let i = 1; i <= total; i++) {
    seats.push(`S${i.toString().padStart(2, '0')}`);
  }
  return seats;
};

export const getPassDuration = (passType) => {
  const durations = {
    daily: '1 Day',
    weekly: '7 Days',
    monthly: '30 Days',
    quarterly: '90 Days',
    annual: '365 Days',
  };
  return durations[passType] || passType;
};

export const getPassFare = (baseFare, passType) => {
  const multipliers = {
    daily: 1,
    weekly: 5,
    monthly: 20,
    quarterly: 55,
    annual: 200,
  };
  return baseFare * (multipliers[passType] || 1);
};

export const truncateText = (text, maxLength = 30) => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

export const getInitials = (name) => {
  if (!name) return 'U';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
};

export const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
};
