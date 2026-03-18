import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Booking from './pages/Booking';
import AdminLogin from './pages/AdminLogin';
import AdminPanel from './pages/AdminPanel';
import { motion } from 'framer-motion';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950 flex flex-col font-sans transition-colors duration-300">
        <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 dark:bg-gray-900/80 border-b border-gray-200/50 dark:border-gray-800/50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center w-full">
            <Link to="/" className="flex items-center gap-2 group">
              <motion.div 
                initial={{ rotate: -10, scale: 0.9 }}
                animate={{ rotate: 0, scale: 1 }}
                whileHover={{ rotate: 10, scale: 1.1 }}
                className="w-8 h-8 rounded-lg shadow-md shadow-brand-500/20 bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-bold"
              >
                F
              </motion.div>
              <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 tracking-tight group-hover:from-brand-600 group-hover:to-brand-400 transition-all duration-300">
                FastBook
              </h1>
            </Link>
            <div className="flex gap-4">
               <Link to="/admin-login" className="text-sm font-medium text-gray-500 hover:text-brand-600 dark:text-gray-400 dark:hover:text-brand-400 transition-colors">Admin Portal</Link>
            </div>
          </div>
        </header>

        <main className="flex-grow flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full relative z-10">
          <Routes>
            <Route path="/" element={<Booking />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin-panel" element={<AdminPanel />} />
          </Routes>
        </main>
        
        {/* Subtle background decoration */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-opacity duration-1000">
           <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-400/10 blur-[100px] mix-blend-multiply dark:mix-blend-screen" />
           <div className="absolute top-[20%] right-[-10%] w-[30%] h-[50%] rounded-full bg-blue-500/5 blur-[120px] mix-blend-multiply dark:mix-blend-screen" />
        </div>
      </div>
    </Router>
  );
}

export default App;
