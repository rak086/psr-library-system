import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { BookOpen } from 'lucide-react';

export default function Login({ setAuthUser }: { setAuthUser: (user: any) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    api.post('/auth/login', { email, password })
      .then(res => {
        const user = res.data;
        setAuthUser(user);
        localStorage.setItem('library_user', JSON.stringify(user));
        
        if (user.role === 'LIBRARIAN') {
          navigate('/librarian');
        } else {
          navigate('/member');
        }
      })
      .catch(err => {
        setError('Invalid email or password');
      });
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md border border-gray-100">
        <div className="flex flex-col items-center mb-6">
          <BookOpen size={48} className="text-blue-600 mb-2" />
          <h2 className="text-2xl font-bold text-gray-800 text-center">P.S.R Engineering College<br/>Library Login</h2>
        </div>
        
        {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm text-center">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input 
              type="email" 
              className="w-full border p-2 rounded focus:ring-blue-500 focus:border-blue-500" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              className="w-full border p-2 rounded focus:ring-blue-500 focus:border-blue-500" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition font-medium">
            Login
          </button>
        </form>

        <div className="mt-6 text-sm text-gray-500 bg-gray-50 p-4 rounded">
          <p className="font-semibold mb-1">Demo Accounts:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Librarian: admin@college.edu / admin123</li>
            <li>Student: john.student@college.edu / password</li>
            <li>Faculty: smith.faculty@college.edu / password</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
