import { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiArrowRight, FiArrowLeft, FiCheck, FiMapPin, FiClock } from 'react-icons/fi';
import DashboardLayout from '../components/layout/DashboardLayout';
import { formatCurrency, getBusTypeColor } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const SEATS = Array.from({ length: 40 }, (_, i) => `S${String(i + 1).padStart(2, '0')}`);

export default function BookingPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const bus = state?.bus;
  const journeyDate = state?.journeyDate || new Date().toISOString().split('T')[0];

  const [passengers, setPassengers] = useState([
    { name: user?.name || '', age: user?.age || '', gender: 'Male', seatNumber: '' }
  ]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: passengers, 2: seats, 3: review

  // Generate stable "already booked" seats using useMemo so they don't change on re-render
  const bookedSeats = useMemo(() => {
    const booked = new Set();
    SEATS.forEach(seat => { if (Math.random() < 0.2) booked.add(seat); });
    return booked;
  }, []);

  if (!bus) {
    return (
      <DashboardLayout title="Book Ticket">
        <div className="text-center py-16">
          <p className="text-slate-400 mb-4">No bus selected. Please search for buses first.</p>
          <button onClick={() => navigate('/search')} className="btn-primary">Search Buses</button>
        </div>
      </DashboardLayout>
    );
  }

  const addPassenger = () => {
    if (passengers.length >= Math.min(6, bus.availableSeats)) {
      toast.error(`Maximum ${Math.min(6, bus.availableSeats)} passengers allowed.`);
      return;
    }
    setPassengers([...passengers, { name: '', age: '', gender: 'Male', seatNumber: '' }]);
  };

  const removePassenger = (index) => {
    if (passengers.length === 1) return;
    const updated = passengers.filter((_, i) => i !== index);
    setPassengers(updated);
    setSelectedSeats(updated.map(p => p.seatNumber).filter(Boolean));
  };

  const updatePassenger = (index, field, value) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const toggleSeat = (seat) => {
    const passengerIndex = selectedSeats.indexOf(seat);
    if (passengerIndex !== -1) {
      const newSeats = selectedSeats.filter(s => s !== seat);
      setSelectedSeats(newSeats);
      const updated = [...passengers];
      updated[passengerIndex] = { ...updated[passengerIndex], seatNumber: '' };
      setPassengers(updated);
    } else if (selectedSeats.length < passengers.length) {
      const nextPassengerIndex = passengers.findIndex(p => !p.seatNumber);
      if (nextPassengerIndex !== -1) {
        const newSeats = [...selectedSeats, seat];
        setSelectedSeats(newSeats);
        const updated = [...passengers];
        updated[nextPassengerIndex] = { ...updated[nextPassengerIndex], seatNumber: seat };
        setPassengers(updated);
      }
    }
  };

  const validateStep1 = () => {
    for (const p of passengers) {
      if (!p.name.trim()) { toast.error('Please enter passenger name.'); return false; }
      if (!p.age || p.age < 1 || p.age > 120) { toast.error('Please enter valid age.'); return false; }
    }
    return true;
  };

  const validateStep2 = () => {
    if (selectedSeats.length !== passengers.length) {
      toast.error(`Please select ${passengers.length} seat(s).`);
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const schedule = bus.schedule?.[0] || {};
      const { data } = await api.post('/bookings', {
        busId: bus._id,
        passengers: passengers.map(p => ({ ...p, age: parseInt(p.age) })),
        journeyDate,
        departureTime: schedule.departureTime || '06:00',
        arrivalTime: schedule.arrivalTime || '20:00',
        source: bus.source,
        destination: bus.destination,
      });

      if (data.success) {
        toast.success('Booking created! Proceed to payment.');
        navigate('/payment', { state: { booking: data.data } });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const totalFare = bus.fare * passengers.length;

  return (
    <DashboardLayout title="Book Ticket" subtitle={`${bus.source} → ${bus.destination}`}>
      {/* Progress steps */}
      <div className="flex items-center gap-2 mb-6">
        {['Passengers', 'Seats', 'Review'].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${step > i + 1 ? 'bg-green-500/20 text-green-400' : step === i + 1 ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-slate-500'}`}>
              {step > i + 1 ? <FiCheck size={14} /> : <span>{i + 1}</span>}
              {s}
            </div>
            {i < 2 && <div className={`h-px w-8 ${step > i + 1 ? 'bg-green-500/50' : 'bg-slate-700'}`} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-4">
          {/* Step 1: Passengers */}
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="glass rounded-2xl p-6 border border-slate-700/50">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base font-semibold text-white">Passenger Details</h3>
                  <button onClick={addPassenger} className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1">
                    + Add Passenger
                  </button>
                </div>
                <div className="space-y-4">
                  {passengers.map((p, i) => (
                    <div key={i} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-slate-300">Passenger {i + 1}</span>
                        {i > 0 && (
                          <button onClick={() => removePassenger(i)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-1">
                          <label className="block text-xs text-slate-400 mb-1">Full Name *</label>
                          <input type="text" value={p.name} onChange={e => updatePassenger(i, 'name', e.target.value)} placeholder="Name" className="input-field text-sm" required />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Age *</label>
                          <input type="number" value={p.age} onChange={e => updatePassenger(i, 'age', e.target.value)} placeholder="Age" min="1" max="120" className="input-field text-sm" required />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Gender *</label>
                          <select value={p.gender} onChange={e => updatePassenger(i, 'gender', e.target.value)} className="input-field text-sm">
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={() => { if (validateStep1()) setStep(2); }} className="btn-primary w-full mt-5 flex items-center justify-center gap-2">
                  Continue to Seat Selection <FiArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Seat selection */}
          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="glass rounded-2xl p-6 border border-slate-700/50">
                <h3 className="text-base font-semibold text-white mb-2">Select Seats</h3>
                <p className="text-sm text-slate-400 mb-5">Select {passengers.length} seat(s) · {selectedSeats.length} selected</p>

                {/* Legend */}
                <div className="flex gap-4 mb-5 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-slate-700 border border-slate-600" /> Available</span>
                  <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-blue-500" /> Selected</span>
                  <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded bg-slate-800 border border-slate-700 opacity-40" /> Booked</span>
                </div>

                {/* Seat grid */}
                <div className="grid grid-cols-8 gap-2 mb-5">
                  {SEATS.map((seat) => {
                    const isSelected = selectedSeats.includes(seat);
                    const isBooked = bookedSeats.has(seat);
                    return (
                      <motion.button
                        key={seat}
                        whileHover={!isBooked ? { scale: 1.1 } : {}}
                        whileTap={!isBooked ? { scale: 0.9 } : {}}
                        onClick={() => !isBooked && toggleSeat(seat)}
                        disabled={isBooked}
                        className={`aspect-square rounded-lg text-xs font-medium transition-all ${
                          isBooked ? 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-40' :
                          isSelected ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' :
                          'bg-slate-700 text-slate-300 hover:bg-slate-600 border border-slate-600'
                        }`}
                      >
                        {seat.replace('S', '')}
                      </motion.button>
                    );
                  })}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:border-slate-600 transition-all text-sm">
                    <FiArrowLeft size={14} /> Back
                  </button>
                  <button onClick={() => { if (validateStep2()) setStep(3); }} className="btn-primary flex-1 flex items-center justify-center gap-2">
                    Review Booking <FiArrowRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="glass rounded-2xl p-6 border border-slate-700/50">
                <h3 className="text-base font-semibold text-white mb-5">Review Your Booking</h3>
                <div className="space-y-3 mb-5">
                  {passengers.map((p, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-slate-700/50">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                          <FiUser size={14} className="text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{p.name}</p>
                          <p className="text-xs text-slate-400">Age: {p.age} · {p.gender}</p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-blue-400">Seat {p.seatNumber}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(2)} className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:border-slate-600 transition-all text-sm">
                    <FiArrowLeft size={14} /> Back
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    disabled={loading}
                    className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Confirm & Pay {formatCurrency(totalFare)} <FiArrowRight size={16} /></>}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Summary sidebar */}
        <div className="space-y-4">
          <div className="glass rounded-2xl p-5 border border-slate-700/50 sticky top-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Booking Summary</h3>
            <div className="ticket-card p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getBusTypeColor(bus.busType)}`}>{bus.busType}</span>
                <span className="text-xs text-slate-400">{bus.busNumber}</span>
              </div>
              <p className="font-bold text-white mb-1">{bus.busName}</p>
              <div className="flex items-center gap-2 text-sm text-slate-300 mb-2">
                <span>{bus.source}</span>
                <FiArrowRight size={12} className="text-slate-500" />
                <span>{bus.destination}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1"><FiClock size={11} /> {bus.duration}</span>
                <span>{new Date(journeyDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Fare per person</span>
                <span>{formatCurrency(bus.fare)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Passengers</span>
                <span>{passengers.length}</span>
              </div>
              <div className="border-t border-slate-700 pt-2 flex justify-between font-bold text-white">
                <span>Total</span>
                <span className="text-blue-400">{formatCurrency(totalFare)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
