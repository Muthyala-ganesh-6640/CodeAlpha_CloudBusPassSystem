import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSearch, FiMapPin, FiCalendar, FiFilter, FiStar,
  FiClock, FiUsers, FiArrowRight, FiRefreshCw
} from 'react-icons/fi';
import DashboardLayout from '../components/layout/DashboardLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { getBusTypeColor, formatCurrency } from '../utils/helpers';
import api from '../utils/api';
import toast from 'react-hot-toast';

const CITIES = ['Bangalore', 'Mumbai', 'Chennai', 'Delhi', 'Pune', 'Hyderabad', 'Ahmedabad', 'Jaipur', 'Kochi', 'Kolkata'];

export default function SearchBusPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ source: '', destination: '', date: new Date().toISOString().split('T')[0] });
  const [filters, setFilters] = useState({ busType: '', sortBy: 'fare_asc', minFare: '', maxFare: '' });
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = async (e, overrideSource, overrideDest) => {
    e?.preventDefault();
    const source = overrideSource || form.source;
    const destination = overrideDest || form.destination;
    if (!source || !destination) {
      toast.error('Please enter source and destination.');
      return;
    }
    if (source.toLowerCase() === destination.toLowerCase()) {
      toast.error('Source and destination cannot be the same.');
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const params = new URLSearchParams({ source, destination, ...filters });
      const { data } = await api.get(`/buses/search?${params}`);
      setBuses(data.data || []);
      if (data.data?.length === 0) toast('No buses found for this route.', { icon: '🔍' });
    } catch (error) {
      toast.error('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = (bus) => {
    navigate('/booking', { state: { bus, journeyDate: form.date } });
  };

  const swapCities = () => {
    setForm(prev => ({ ...prev, source: prev.destination, destination: prev.source }));
  };

  return (
    <DashboardLayout title="Search Buses" subtitle="Find and book your perfect journey">
      {/* Search form */}
      <div className="glass rounded-2xl p-6 border border-slate-700/50 mb-6">
        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <label className="block text-xs text-slate-400 mb-1.5 font-medium">From</label>
              <div className="relative">
                <FiMapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400" />
                <input
                  type="text"
                  value={form.source}
                  onChange={e => setForm({ ...form, source: e.target.value })}
                  placeholder="Source city"
                  className="input-field pl-9"
                  list="source-cities"
                />
                <datalist id="source-cities">
                  {CITIES.map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
            </div>

            <div className="relative">
              <label className="block text-xs text-slate-400 mb-1.5 font-medium">To</label>
              <div className="relative">
                <FiMapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-400" />
                <input
                  type="text"
                  value={form.destination}
                  onChange={e => setForm({ ...form, destination: e.target.value })}
                  placeholder="Destination city"
                  className="input-field pl-9"
                  list="dest-cities"
                />
                <datalist id="dest-cities">
                  {CITIES.map(c => <option key={c} value={c} />)}
                </datalist>
                <button type="button" onClick={swapCities} className="absolute -left-5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-600 transition-all z-10 hidden md:flex">
                  ⇄
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5 font-medium">Journey Date</label>
              <div className="relative">
                <FiCalendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="input-field pl-9"
                />
              </div>
            </div>

            <div className="flex gap-2 items-end">
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary flex-1 flex items-center justify-center gap-2 py-2.5"
              >
                <FiSearch size={16} /> Search
              </motion.button>
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2.5 rounded-lg border transition-all ${showFilters ? 'bg-blue-500/20 border-blue-500/40 text-blue-400' : 'border-slate-700 text-slate-400 hover:border-slate-600'}`}
              >
                <FiFilter size={16} />
              </button>
            </div>
          </div>

          {/* Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-700/50">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Bus Type</label>
                    <select value={filters.busType} onChange={e => setFilters({ ...filters, busType: e.target.value })} className="input-field">
                      <option value="">All Types</option>
                      {['AC', 'Non-AC', 'Sleeper', 'Semi-Sleeper', 'Volvo', 'Mini'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Sort By</label>
                    <select value={filters.sortBy} onChange={e => setFilters({ ...filters, sortBy: e.target.value })} className="input-field">
                      <option value="fare_asc">Fare: Low to High</option>
                      <option value="fare_desc">Fare: High to Low</option>
                      <option value="rating">Best Rated</option>
                      <option value="seats">Most Seats</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Min Fare (₹)</label>
                    <input type="number" value={filters.minFare} onChange={e => setFilters({ ...filters, minFare: e.target.value })} placeholder="0" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Max Fare (₹)</label>
                    <input type="number" value={filters.maxFare} onChange={e => setFilters({ ...filters, maxFare: e.target.value })} placeholder="5000" className="input-field" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <LoadingSpinner size="lg" text="Searching buses..." />
        </div>
      ) : searched && buses.length === 0 ? (
        <EmptyState
          icon={FiSearch}
          title="No buses found"
          description={`No buses available from ${form.source} to ${form.destination}. Try different cities or dates.`}
        />
      ) : (
        <div className="space-y-4">
          {buses.length > 0 && (
            <p className="text-slate-400 text-sm">{buses.length} bus{buses.length !== 1 ? 'es' : ''} found</p>
          )}
          {buses.map((bus, i) => (
            <motion.div
              key={bus._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl border border-slate-700/50 hover:border-blue-500/30 transition-all overflow-hidden"
            >
              <div className="p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Bus info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-lg font-bold text-white">{bus.busName}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getBusTypeColor(bus.busType)}`}>
                        {bus.busType}
                      </span>
                      <span className="text-xs text-slate-400">{bus.busNumber}</span>
                    </div>

                    {/* Route */}
                    <div className="flex items-center gap-4 mb-3">
                      <div>
                        <p className="text-xl font-bold text-white">{bus.source}</p>
                        {bus.schedule?.[0] && <p className="text-sm text-blue-400">{bus.schedule[0].departureTime}</p>}
                      </div>
                      <div className="flex-1 flex items-center gap-2 max-w-32">
                        <div className="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-purple-500/50" />
                        <FiClock size={12} className="text-slate-400" />
                        <div className="flex-1 h-px bg-gradient-to-r from-purple-500/50 to-blue-500/50" />
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-white">{bus.destination}</p>
                        {bus.schedule?.[0] && <p className="text-sm text-purple-400">{bus.schedule[0].arrivalTime}</p>}
                      </div>
                    </div>

                    {/* Details row */}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
                      <span className="flex items-center gap-1"><FiClock size={13} /> {bus.duration}</span>
                      <span className="flex items-center gap-1"><FiUsers size={13} /> {bus.availableSeats} seats left</span>
                      <span className="flex items-center gap-1"><FiStar size={13} className="text-yellow-400" /> {bus.rating}</span>
                      <span className="text-slate-500">{bus.operator}</span>
                    </div>

                    {/* Amenities */}
                    {bus.amenities?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {bus.amenities.map(a => (
                          <span key={a} className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                            {a === 'WiFi' ? '📶' : a === 'AC' ? '❄️' : a === 'Charging Port' ? '🔌' : '✓'} {a}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Fare & Book */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 md:min-w-32">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-400">{formatCurrency(bus.fare)}</p>
                      <p className="text-xs text-slate-400">per person</p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleBook(bus)}
                      disabled={bus.availableSeats === 0}
                      className="btn-primary flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {bus.availableSeats === 0 ? 'Full' : <>Book Now <FiArrowRight size={14} /></>}
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Popular routes */}
      {!searched && (
        <div className="mt-8">
          <h3 className="text-base font-semibold text-white mb-4">Popular Routes</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { from: 'Bangalore', to: 'Mumbai' },
              { from: 'Delhi', to: 'Jaipur' },
              { from: 'Chennai', to: 'Bangalore' },
              { from: 'Mumbai', to: 'Pune' },
            ].map((route) => (
              <motion.button
                key={`${route.from}-${route.to}`}
                whileHover={{ scale: 1.02 }}
                onClick={() => {
                  setForm(prev => ({ ...prev, source: route.from, destination: route.to }));
                  handleSearch(null, route.from, route.to);
                }}
                className="glass rounded-xl p-3 border border-slate-700/50 hover:border-blue-500/30 text-left transition-all"
              >
                <p className="text-sm font-medium text-white">{route.from}</p>
                <p className="text-xs text-slate-400">→ {route.to}</p>
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
