import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { client } from '../api/client';
import { Lock } from 'lucide-react';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await client.post('token/', { username, password });
      localStorage.setItem('access_token', res.data.access);
      localStorage.setItem('refresh_token', res.data.refresh);
      navigate('/admin-panel');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid credentials');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 bg-white dark:bg-gray-900 p-8 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm">
      <div className="text-center mb-8">
        <div className="inline-flex justify-center items-center w-12 h-12 rounded-full bg-brand-100 text-brand-600 mb-4 dark:bg-brand-900/50 dark:text-brand-400">
          <Lock size={24} />
        </div>
        <h2 className="text-2xl font-bold">Admin Login</h2>
        <p className="text-sm text-gray-500 mt-2">Sign in to manage reservations</p>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded text-sm mb-4">{error}</div>}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
          <input required type="text" className="input-field" value={username} onChange={e => setUsername(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
          <input required type="password" className="input-field" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button type="submit" className="btn-primary w-full mt-4 flex justify-center items-center space-x-2">
          <span>Login</span>
        </button>
      </form>
    </div>
  );
}
