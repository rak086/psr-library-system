import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import LibrarianDashboard from './pages/LibrarianDashboard';
import MemberDashboard from './pages/MemberDashboard';
import Login from './pages/Login';

function App() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('library_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('library_user');
    setUser(null);
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-blue-600 text-white p-4 shadow-md">
          <div className="container mx-auto flex justify-between items-center">
            <Link to="/" className="text-xl font-bold flex items-center uppercase tracking-wide">
              P.S.R ENGINEERING COLLEGE LIBRARY
            </Link>
            
            <div className="space-x-4 flex items-center">
              {user ? (
                <>
                  <span className="text-sm bg-blue-700 px-3 py-1 rounded-full">
                    {user.name} ({user.role})
                  </span>
                  {user.role === 'LIBRARIAN' && (
                    <Link to="/librarian" className="hover:underline">Dashboard</Link>
                  )}
                  {user.role !== 'LIBRARIAN' && (
                    <Link to="/member" className="hover:underline">Dashboard</Link>
                  )}
                  <button onClick={handleLogout} className="text-sm bg-red-500 px-3 py-1 rounded hover:bg-red-600 transition">
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" className="hover:underline">Login</Link>
              )}
            </div>
          </div>
        </nav>
        
        <main className="container mx-auto p-4 mt-6">
          <Routes>
            <Route path="/login" element={!user ? <Login setAuthUser={setUser} /> : <Navigate to={user.role === 'LIBRARIAN' ? "/librarian" : "/member"} />} />
            
            <Route path="/member" element={user && user.role !== 'LIBRARIAN' ? <MemberDashboard user={user} /> : <Navigate to="/login" />} />
            
            <Route path="/librarian" element={user && user.role === 'LIBRARIAN' ? <LibrarianDashboard /> : <Navigate to="/login" />} />
            
            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
