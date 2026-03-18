import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { client } from '../api/client';
import { LogOut, CheckCircle, XCircle, Calendar, Clock, Loader2, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminPanel() {
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchReservations = async () => {
    try {
      const res = await client.get('reservations/');
      setReservations(res.data);
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate('/admin-login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await client.patch(`admin/reservations/${id}/`, { status });
      fetchReservations();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/admin-login');
  };

  const total = reservations.length;
  const pending = reservations.filter(r => r.status === 'pending').length;
  const confirmed = reservations.filter(r => r.status === 'confirmed').length;

  return (
    <div className="w-full">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Dashboard</h2>
          <p className="text-gray-500 dark:text-gray-400">Overview of all reservations and bookings.</p>
        </div>
        <button onClick={handleLogout} className="btn-outline flex items-center shadow-sm">
          <LogOut size={16} className="mr-2" /> Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {[
          { label: 'Total Bookings', value: total, icon: Calendar, color: 'text-brand-600', bg: 'bg-brand-50 dark:bg-brand-900/20' },
          { label: 'Pending Confirmation', value: pending, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Confirmed Sessions', value: confirmed, icon: Users, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
        ].map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            key={stat.label} 
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 p-6 flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{stat.label}</p>
              <h4 className="text-4xl font-extrabold text-gray-900 dark:text-white">{stat.value}</h4>
            </div>
            <div className={`p-4 rounded-full ${stat.bg} ${stat.color}`}>
              <stat.icon size={28} />
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-white dark:bg-gray-800/80 rounded-2xl shadow-lg shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700 overflow-hidden backdrop-blur-sm"
      >
        <div className="p-6 border-b border-gray-100 dark:border-gray-700/50 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
          <h3 className="text-lg font-bold">Recent Reservations</h3>
        </div>
        
        {loading ? (
           <div className="flex justify-center items-center py-20 px-6 text-gray-400">
             <Loader2 className="animate-spin text-brand-500" size={32} />
           </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50/80 dark:bg-gray-800/30">
                <tr>
                  <th className="px-6 py-4 font-semibold tracking-wider">Customer</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Service Details</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Date & Time</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Status</th>
                  <th className="px-6 py-4 font-semibold tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {reservations.map((res, i) => (
                    <motion.tr 
                      initial={{ opacity: 0, y: 10 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.05 }}
                      key={res.id} 
                      className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-700/20 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900 dark:text-gray-100">{res.customer_name}</div>
                        <div className="text-xs text-gray-500 mt-1">{res.customer_email} • {res.customer_phone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">{res.time_slot?.service_name}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium">{res.time_slot?.date}</div>
                        <div className="text-xs text-gray-500 mt-1">{res.time_slot?.start_time.substring(0, 5)} - {res.time_slot?.end_time.substring(0, 5)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider
                          ${res.status === 'confirmed' ? 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400 border border-green-200 dark:border-green-500/20' : ''}
                          ${res.status === 'pending' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20' : ''}
                          ${res.status === 'cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400 border border-red-200 dark:border-red-500/20' : ''}
                        `}>
                          {res.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {res.status === 'pending' && (
                          <div className="flex justify-end gap-2 text-gray-400">
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handleStatusChange(res.id, 'confirmed')} className="hover:text-green-600 dark:hover:text-green-400 transition-colors p-1" title="Confirm">
                              <CheckCircle size={22} />
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handleStatusChange(res.id, 'cancelled')} className="hover:text-red-600 dark:hover:text-red-400 transition-colors p-1" title="Cancel">
                              <XCircle size={22} />
                            </motion.button>
                          </div>
                        )}
                        {res.status !== 'pending' && <span className="text-gray-300 dark:text-gray-600 font-medium italic text-xs">Processed</span>}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
                {!loading && reservations.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500 font-medium">No reservations found yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}
