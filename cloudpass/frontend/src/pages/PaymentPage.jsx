import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCreditCard, FiSmartphone, FiGlobe, FiDollarSign,
  FiLock, FiCheck, FiArrowRight, FiShield
} from 'react-icons/fi';
import DashboardLayout from '../components/layout/DashboardLayout';
import { formatCurrency } from '../utils/helpers';
import api from '../utils/api';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / Debit Card', icon: FiCreditCard, color: 'blue' },
  { id: 'upi', label: 'UPI Payment', icon: FiSmartphone, color: 'green' },
  { id: 'netbanking', label: 'Net Banking', icon: FiGlobe, color: 'purple' },
  { id: 'wallet', label: 'Digital Wallet', icon: FiDollarSign, color: 'orange' },
];

export default function PaymentPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const booking = state?.booking;

  const [method, setMethod] = useState('card');
  const [cardForm, setCardForm] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [upiId, setUpiId] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);

  if (!booking) {
    return (
      <DashboardLayout title="Payment">
        <div className="text-center py-16">
          <p className="text-slate-400 mb-4">No booking found. Please create a booking first.</p>
          <button onClick={() => navigate('/search')} className="btn-primary">Search Buses</button>
        </div>
      </DashboardLayout>
    );
  }

  const formatCardNumber = (value) => {
    return value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim().substring(0, 19);
  };

  const formatExpiry = (value) => {
    return value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').substring(0, 5);
  };

  const handlePayment = async () => {
    if (method === 'card') {
      if (!cardForm.number || cardForm.number.replace(/\s/g, '').length < 16) {
        toast.error('Please enter a valid card number.'); return;
      }
      if (!cardForm.name) { toast.error('Please enter cardholder name.'); return; }
      if (!cardForm.expiry || cardForm.expiry.length < 5) { toast.error('Please enter expiry date.'); return; }
      if (!cardForm.cvv || cardForm.cvv.length < 3) { toast.error('Please enter CVV.'); return; }
    }
    if (method === 'upi' && !upiId) {
      toast.error('Please enter UPI ID.'); return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/payments/process', {
        bookingId: booking._id,
        method,
        cardNumber: cardForm.number.replace(/\s/g, ''),
        upiId,
        amount: booking.totalFare,
      });

      if (data.success) {
        setPaymentResult(data.data);
        setSuccess(true);
        toast.success('Payment successful!');
      } else {
        toast.error(data.message || 'Payment failed.');
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Payment failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success && paymentResult) {
    return (
      <DashboardLayout title="Payment Successful">
        <div className="max-w-lg mx-auto">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass rounded-2xl p-8 border border-green-500/20 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6"
            >
              <FiCheck size={36} className="text-green-400" />
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-2">Payment Successful!</h2>
            <p className="text-slate-400 mb-6">Your ticket has been generated and is ready to download.</p>

            <div className="bg-slate-800/50 rounded-xl p-4 mb-6 text-left space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Payment ID</span>
                <span className="text-white font-mono text-xs">{paymentResult.payment?.paymentId}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Amount Paid</span>
                <span className="text-green-400 font-bold">{formatCurrency(paymentResult.payment?.amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Booking ID</span>
                <span className="text-white font-mono text-xs">{booking.bookingId}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Ticket ID</span>
                <span className="text-blue-400 font-mono text-xs">{paymentResult.ticket?.ticketId}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => navigate('/my-tickets')} className="btn-primary flex-1 flex items-center justify-center gap-2">
                View Ticket <FiArrowRight size={16} />
              </button>
              <button onClick={() => navigate('/dashboard')} className="flex-1 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:border-slate-600 transition-all text-sm">
                Dashboard
              </button>
            </div>
          </motion.div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Payment" subtitle="Complete your booking">
      <div className="max-w-2xl mx-auto">
        {/* Order summary */}
        <div className="glass rounded-2xl p-5 border border-slate-700/50 mb-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Order Summary</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-white">{booking.source} → {booking.destination}</p>
              <p className="text-sm text-slate-400">{booking.bookingId} · {booking.passengers?.length} passenger(s)</p>
            </div>
            <p className="text-2xl font-bold text-blue-400">{formatCurrency(booking.totalFare)}</p>
          </div>
        </div>

        {/* Payment methods */}
        <div className="glass rounded-2xl p-6 border border-slate-700/50 mb-6">
          <h3 className="text-base font-semibold text-white mb-4">Select Payment Method</h3>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {PAYMENT_METHODS.map((m) => (
              <motion.button
                key={m.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setMethod(m.id)}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                  method === m.id
                    ? 'border-blue-500/50 bg-blue-500/10 text-blue-400'
                    : 'border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                <m.icon size={18} />
                <span className="text-sm font-medium">{m.label}</span>
              </motion.button>
            ))}
          </div>

          {/* Card form */}
          <AnimatePresence mode="wait">
            {method === 'card' && (
              <motion.div key="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Card Number</label>
                  <input
                    type="text"
                    value={cardForm.number}
                    onChange={e => setCardForm({ ...cardForm, number: formatCardNumber(e.target.value) })}
                    placeholder="1234 5678 9012 3456"
                    className="input-field font-mono"
                    maxLength={19}
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Cardholder Name</label>
                  <input type="text" value={cardForm.name} onChange={e => setCardForm({ ...cardForm, name: e.target.value })} placeholder="John Doe" className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Expiry Date</label>
                    <input type="text" value={cardForm.expiry} onChange={e => setCardForm({ ...cardForm, expiry: formatExpiry(e.target.value) })} placeholder="MM/YY" className="input-field" maxLength={5} />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">CVV</label>
                    <input type="password" value={cardForm.cvv} onChange={e => setCardForm({ ...cardForm, cvv: e.target.value.replace(/\D/g, '').substring(0, 4) })} placeholder="•••" className="input-field" maxLength={4} />
                  </div>
                </div>
              </motion.div>
            )}

            {method === 'upi' && (
              <motion.div key="upi" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <label className="block text-xs text-slate-400 mb-1.5">UPI ID</label>
                <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="yourname@upi" className="input-field" />
              </motion.div>
            )}

            {(method === 'netbanking' || method === 'wallet') && (
              <motion.div key={method} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                  <p className="text-slate-400 text-sm">You will be redirected to complete payment via {method === 'netbanking' ? 'Net Banking' : 'Digital Wallet'}.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Security note */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-6">
          <FiShield size={14} className="text-green-400" />
          <span>Your payment is secured with 256-bit SSL encryption. CloudPay Gateway.</span>
        </div>

        {/* Pay button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handlePayment}
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Processing Payment...
            </>
          ) : (
            <>
              <FiLock size={18} />
              Pay {formatCurrency(booking.totalFare)} Securely
            </>
          )}
        </motion.button>
      </div>
    </DashboardLayout>
  );
}
