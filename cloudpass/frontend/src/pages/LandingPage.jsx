import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiTruck, FiShield, FiZap, FiDownload, FiArrowRight,
  FiClock, FiCreditCard, FiSearch
} from 'react-icons/fi';

const features = [
  { icon: FiSearch, title: 'Smart Search', desc: 'Find buses by source, destination, date and filters instantly.' },
  { icon: FiShield, title: 'Secure Booking', desc: 'JWT-secured bookings with encrypted payment processing.' },
  { icon: FiDownload, title: 'PDF Tickets', desc: 'Download digital tickets and bus passes as PDF instantly.' },
  { icon: FiZap, title: 'QR Verification', desc: 'Smart QR codes for quick and contactless ticket verification.' },
  { icon: FiCreditCard, title: 'Easy Payments', desc: 'Multiple payment methods: Card, UPI, Net Banking, Wallet.' },
  { icon: FiClock, title: 'Bus Passes', desc: 'Daily, weekly, monthly and annual bus passes available.' },
];

const stats = [
  { value: '50K+', label: 'Happy Passengers' },
  { value: '200+', label: 'Bus Routes' },
  { value: '99.9%', label: 'Uptime' },
  { value: '4.8★', label: 'App Rating' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-dark border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <FiTruck size={18} className="text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">CloudPass</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-slate-300 hover:text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-all text-sm font-medium">
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 left-1/2 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-6">
              <FiZap size={14} /> Cloud-Powered Bus Pass System
            </span>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Smart Bus Tickets
              <br />
              <span className="gradient-text">In The Cloud</span>
            </h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Book bus tickets, generate digital passes, and manage your travel — all in one premium platform powered by the cloud.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary flex items-center gap-2 text-base px-8 py-3"
                >
                  Start Booking <FiArrowRight size={18} />
                </motion.button>
              </Link>
              <Link to="/login">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-3 rounded-lg border border-slate-700 text-slate-300 hover:border-blue-500/50 hover:text-white transition-all text-base font-medium"
                >
                  Sign In
                </motion.button>
              </Link>
            </div>
          </motion.div>

          {/* Hero visual */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-16 relative"
          >
            <div className="glass rounded-2xl border border-slate-700/50 p-6 max-w-4xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Mock ticket card */}
                <div className="ticket-card p-4 col-span-2">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs text-slate-400 font-medium">E-TICKET</span>
                    <span className="text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">● Confirmed</span>
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div>
                      <p className="text-2xl font-bold text-white">BLR</p>
                      <p className="text-xs text-slate-400">Bangalore</p>
                    </div>
                    <div className="flex-1 flex items-center gap-2">
                      <div className="flex-1 h-px bg-gradient-to-r from-blue-500 to-purple-500" />
                      <FiTruck size={16} className="text-blue-400" />
                      <div className="flex-1 h-px bg-gradient-to-r from-purple-500 to-blue-500" />
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-white">MUM</p>
                      <p className="text-xs text-slate-400">Mumbai</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="text-xs text-slate-400">Departure</p>
                      <p className="text-sm font-semibold text-white">06:00 AM</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Duration</p>
                      <p className="text-sm font-semibold text-white">14h 30m</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Fare</p>
                      <p className="text-sm font-semibold text-blue-400">₹850</p>
                    </div>
                  </div>
                </div>
                {/* Stats mini */}
                <div className="space-y-3">
                  {[
                    { label: 'Active Passes', value: '3', color: 'text-green-400' },
                    { label: 'Total Bookings', value: '24', color: 'text-blue-400' },
                    { label: 'Saved', value: '₹2,400', color: 'text-purple-400' },
                  ].map((s) => (
                    <div key={s.label} className="glass rounded-xl p-3">
                      <p className="text-xs text-slate-400">{s.label}</p>
                      <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 border-y border-slate-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-4xl font-bold gradient-text mb-2">{stat.value}</p>
                <p className="text-slate-400 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">A complete bus pass management platform built for the modern traveler.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="glass rounded-2xl p-6 border border-slate-700/50 hover:border-blue-500/30 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4">
                  <f.icon size={22} className="text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="glass rounded-3xl p-12 border border-blue-500/20 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5" />
            <div className="relative z-10">
              <h2 className="text-4xl font-bold mb-4">Ready to Travel Smarter?</h2>
              <p className="text-slate-400 text-lg mb-8">Join thousands of passengers using CloudPass for seamless bus travel.</p>
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn-primary text-base px-10 py-3"
                >
                  Create Free Account
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <FiTruck size={14} className="text-white" />
            </div>
            <span className="font-bold gradient-text">CloudPass</span>
          </div>
          <p className="text-slate-500 text-sm">© 2024 CloudPass. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-slate-400">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
