import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTruck, FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, FiCheck } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatCurrency, getBusTypeColor } from '../../utils/helpers';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const EMPTY_BUS = {
  busNumber: '', busName: '', busType: 'AC', source: '', destination: '',
  totalSeats: 40, fare: '', distance: '', duration: '', operator: 'CloudPass Transport',
  amenities: [], rating: 4.0, isActive: true,
};

export default function AdminBuses() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editBus, setEditBus] = useState(null);
  const [form, setForm] = useState(EMPTY_BUS);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => { fetchBuses(); }, [page]);

  const fetchBuses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/buses?page=${page}&limit=10`);
      setBuses(data.data || []);
      setTotalPages(data.pages || 1);
    } catch (error) {
      toast.error('Failed to load buses.');
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => { setForm(EMPTY_BUS); setEditBus(null); setShowModal(true); };
  const openEdit = (bus) => { setForm({ ...bus, amenities: bus.amenities || [] }); setEditBus(bus); setShowModal(true); };

  const handleSave = async () => {
    if (!form.busNumber || !form.busName || !form.source || !form.destination || !form.fare) {
      toast.error('Please fill all required fields.'); return;
    }
    setSaving(true);
    try {
      if (editBus) {
        await api.put(`/buses/${editBus._id}`, form);
        toast.success('Bus updated successfully.');
      } else {
        await api.post('/buses', { ...form, availableSeats: form.totalSeats });
        toast.success('Bus created successfully.');
      }
      setShowModal(false);
      fetchBuses();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (busId, busName) => {
    if (!confirm(`Delete bus "${busName}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/buses/${busId}`);
      toast.success('Bus deleted.');
      fetchBuses();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed.');
    }
  };

  const toggleAmenity = (amenity) => {
    setForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const filteredBuses = buses.filter(b =>
    !search || b.busName?.toLowerCase().includes(search.toLowerCase()) ||
    b.busNumber?.toLowerCase().includes(search.toLowerCase()) ||
    b.source?.toLowerCase().includes(search.toLowerCase()) ||
    b.destination?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout title="Manage Buses" subtitle="Add, edit and manage bus fleet">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search buses..." className="input-field pl-9" />
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
          <FiPlus size={16} /> Add Bus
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
                  {['Bus', 'Route', 'Type', 'Seats', 'Fare', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs text-slate-400 font-medium px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredBuses.map((bus, i) => (
                  <motion.tr key={bus._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-white">{bus.busName}</p>
                      <p className="text-xs text-slate-400 font-mono">{bus.busNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-slate-300">{bus.source} → {bus.destination}</p>
                      <p className="text-xs text-slate-500">{bus.distance} km · {bus.duration}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getBusTypeColor(bus.busType)}`}>{bus.busType}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-slate-300">{bus.availableSeats}/{bus.totalSeats}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-blue-400">{formatCurrency(bus.fare)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={bus.isActive ? 'active' : 'cancelled'} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(bus)} className="p-1.5 rounded-lg text-blue-400 hover:bg-blue-400/10 transition-colors">
                          <FiEdit2 size={14} />
                        </button>
                        <button onClick={() => handleDelete(bus._id, bus.busName)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors">
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredBuses.length === 0 && (
            <p className="text-slate-500 text-sm p-8 text-center">No buses found.</p>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 disabled:opacity-40 text-sm">Previous</button>
          <span className="text-slate-400 text-sm">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-400 disabled:opacity-40 text-sm">Next</button>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={() => setShowModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900 rounded-2xl border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-5 border-b border-slate-700">
                  <h3 className="text-base font-semibold text-white">{editBus ? 'Edit Bus' : 'Add New Bus'}</h3>
                  <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white"><FiX size={20} /></button>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Bus Number *</label>
                      <input type="text" value={form.busNumber} onChange={e => setForm({ ...form, busNumber: e.target.value.toUpperCase() })} placeholder="KA01AB1234" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Bus Name *</label>
                      <input type="text" value={form.busName} onChange={e => setForm({ ...form, busName: e.target.value })} placeholder="Express Name" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Source *</label>
                      <input type="text" value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} placeholder="City" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Destination *</label>
                      <input type="text" value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} placeholder="City" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Bus Type</label>
                      <select value={form.busType} onChange={e => setForm({ ...form, busType: e.target.value })} className="input-field">
                        {['AC', 'Non-AC', 'Sleeper', 'Semi-Sleeper', 'Volvo', 'Mini'].map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Fare (₹) *</label>
                      <input type="number" value={form.fare} onChange={e => setForm({ ...form, fare: e.target.value })} placeholder="500" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Total Seats</label>
                      <input type="number" value={form.totalSeats} onChange={e => setForm({ ...form, totalSeats: parseInt(e.target.value) })} className="input-field" />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Distance (km)</label>
                      <input type="number" value={form.distance} onChange={e => setForm({ ...form, distance: e.target.value })} placeholder="500" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Duration</label>
                      <input type="text" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="8h 30m" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Operator</label>
                      <input type="text" value={form.operator} onChange={e => setForm({ ...form, operator: e.target.value })} className="input-field" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-2">Amenities</label>
                    <div className="flex flex-wrap gap-2">
                      {['WiFi', 'Charging Port', 'AC', 'Water Bottle', 'Blanket', 'Snacks', 'Entertainment'].map(a => (
                        <button key={a} type="button" onClick={() => toggleAmenity(a)} className={`text-xs px-3 py-1.5 rounded-full border transition-all ${form.amenities.includes(a) ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'border-slate-700 text-slate-400 hover:border-slate-600'}`}>
                          {form.amenities.includes(a) && <FiCheck size={10} className="inline mr-1" />}{a}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="text-sm text-slate-300">Active</label>
                    <button type="button" onClick={() => setForm({ ...form, isActive: !form.isActive })} className={`w-10 h-5 rounded-full transition-all ${form.isActive ? 'bg-blue-500' : 'bg-slate-700'}`}>
                      <div className={`w-4 h-4 rounded-full bg-white transition-transform mx-0.5 ${form.isActive ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
                <div className="flex gap-3 p-5 border-t border-slate-700">
                  <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:border-slate-600 transition-all text-sm">Cancel</button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
                    {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiCheck size={16} />}
                    {editBus ? 'Update Bus' : 'Create Bus'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
