import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiTruck, FiArrowLeft, FiHome } from 'react-icons/fi';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="text-9xl font-black gradient-text mb-4">404</div>
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-6">
            <FiTruck size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-3">Page Not Found</h1>
          <p className="text-slate-400 text-lg max-w-md mx-auto">
            Looks like this bus route doesn't exist. The page you're looking for has gone off-route.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <Link to="/">
            <button className="btn-primary flex items-center gap-2">
              <FiHome size={16} /> Go Home
            </button>
          </Link>
          <button onClick={() => window.history.back()} className="flex items-center gap-2 px-6 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:border-slate-600 transition-all">
            <FiArrowLeft size={16} /> Go Back
          </button>
        </motion.div>
      </div>
    </div>
  );
}
