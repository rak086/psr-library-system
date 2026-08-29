import { useState, useEffect } from 'react';
import api from '../api';
import { BookPlus, Search, Trash2, Users, BarChart3, ScanBarcode } from 'lucide-react';

export default function LibrarianDashboard() {
  const [books, setBooks] = useState([]);
  const [records, setRecords] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ totalBooks: 0, totalMembers: 0, totalTransactions: 0, totalFines: 0, mostBorrowedBook: '' });
  const [newBook, setNewBook] = useState({ title: '', author: '', isbn: '', category: '', totalCopies: 1, location: '' });
  
  // Barcode quick issue state
  const [barcodeInput, setBarcodeInput] = useState('');
  const [studentIdInput, setStudentIdInput] = useState('');

  const fetchData = () => {
    api.get('/books').then(res => setBooks(res.data)).catch(console.error);
    api.get('/borrowing').then(res => setRecords(res.data)).catch(console.error);
    api.get('/analytics/summary').then(res => setStats(res.data)).catch(console.error);
    api.get('/users').then(res => setUsers(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    api.post('/books', newBook).then(() => {
      fetchData();
      setNewBook({ title: '', author: '', isbn: '', category: '', totalCopies: 1, location: '' });
      alert('Book added successfully!');
    }).catch(console.error);
  };

  const handleDeleteBook = (id: number) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      api.delete(`/books/${id}`)
        .then(() => fetchData())
        .catch(err => alert("Failed to delete. It might be currently borrowed."));
    }
  };

  const handleDeleteUser = (id: number) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      api.delete(`/users/${id}`)
        .then(() => fetchData())
        .catch(err => alert("Failed to delete user. They might have active borrowed books."));
    }
  };

  const handleBarcodeIssue = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate finding book by ISBN (barcode) and issuing to student
    const book = books.find((b: any) => b.isbn === barcodeInput);
    if (!book) {
      alert("Book with this ISBN/Barcode not found!");
      return;
    }
    
    // Using dummy student logic for now (default user id 2 = John Doe student)
    const userId = studentIdInput ? parseInt(studentIdInput) : 2; 

    api.post('/borrowing/issue', { userId: userId, bookId: book.id })
      .then(() => {
        alert("Book successfully issued via Barcode Scanner!");
        setBarcodeInput('');
        setStudentIdInput('');
        fetchData();
      })
      .catch(err => alert("Failed to issue book: " + (err.response?.data?.message || err.message)));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2">Admin Dashboard</h2>
      
      {/* Reports & Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-blue-100 flex flex-col items-center justify-center">
          <span className="text-gray-500 text-sm font-semibold mb-1">Total Books</span>
          <span className="text-3xl font-bold text-blue-600">{stats.totalBooks}</span>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-green-100 flex flex-col items-center justify-center">
          <span className="text-gray-500 text-sm font-semibold mb-1">Total Members</span>
          <span className="text-3xl font-bold text-green-600">{stats.totalMembers}</span>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-purple-100 flex flex-col items-center justify-center">
          <span className="text-gray-500 text-sm font-semibold mb-1">Transactions</span>
          <span className="text-3xl font-bold text-purple-600">{stats.totalTransactions}</span>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-red-100 flex flex-col items-center justify-center">
          <span className="text-gray-500 text-sm font-semibold mb-1">Fines Collected</span>
          <span className="text-3xl font-bold text-red-600">₹{stats.totalFines}</span>
        </div>
        <div className="md:col-span-4 bg-blue-50 p-3 rounded-lg flex items-center border border-blue-100">
           <BarChart3 className="text-blue-600 mr-2" />
           <span className="text-sm text-blue-900"><strong>Trending Book this week:</strong> {stats.mostBorrowedBook}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quick Scan (Barcode) */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 flex items-center"><ScanBarcode className="mr-2" size={20} /> Barcode Quick Scan</h3>
          <p className="text-sm text-gray-500 mb-4">Use a barcode scanner or enter ISBN manually to instantly issue a book to a student.</p>
          <form onSubmit={handleBarcodeIssue} className="space-y-4">
            <input 
              className="w-full border p-2 rounded focus:ring-blue-500" 
              placeholder="Scan Book Barcode / ISBN" 
              value={barcodeInput} 
              onChange={e => setBarcodeInput(e.target.value)} 
              required 
              autoFocus
            />
            <input 
              className="w-full border p-2 rounded focus:ring-blue-500" 
              placeholder="Student ID (Leave empty for default)" 
              value={studentIdInput} 
              onChange={e => setStudentIdInput(e.target.value)} 
            />
            <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full font-medium">
              Issue Book Instantly
            </button>
          </form>
        </div>

        {/* Add Book Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 flex items-center"><BookPlus className="mr-2" size={20} /> Add New Book to Catalog</h3>
          <form onSubmit={handleAddBook} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input className="border p-2 rounded" placeholder="Title" value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} required />
              <input className="border p-2 rounded" placeholder="Author" value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} required />
              <input className="border p-2 rounded" placeholder="ISBN (Barcode)" value={newBook.isbn} onChange={e => setNewBook({...newBook, isbn: e.target.value})} required />
              <input className="border p-2 rounded" placeholder="Category" value={newBook.category} onChange={e => setNewBook({...newBook, category: e.target.value})} required />
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Copies:</span>
                <input type="number" min="1" className="border p-2 rounded w-full" value={newBook.totalCopies} onChange={e => setNewBook({...newBook, totalCopies: parseInt(e.target.value)})} required />
              </div>
              <input className="border p-2 rounded" placeholder="Shelf Location" value={newBook.location} onChange={e => setNewBook({...newBook, location: e.target.value})} required />
            </div>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full font-medium">Save Book</button>
          </form>
        </div>
      </div>

      {/* Circulation Log (Who borrowed what) */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 flex items-center"><Users className="mr-2" size={20} /> Circulation Log (All Students)</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="py-2 px-4 text-left border-b">Student Name</th>
                <th className="py-2 px-4 text-left border-b">Book Title</th>
                <th className="py-2 px-4 text-left border-b">Issue Date</th>
                <th className="py-2 px-4 text-left border-b">Due Date</th>
                <th className="py-2 px-4 text-left border-b">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r: any) => (
                <tr key={r.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-4 font-bold text-blue-700">{r.user.name} ({r.user.department})</td>
                  <td className="py-2 px-4 font-medium">{r.book.title}</td>
                  <td className="py-2 px-4">{r.issueDate}</td>
                  <td className="py-2 px-4">{r.dueDate}</td>
                  <td className="py-2 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${r.status === 'RETURNED' ? 'bg-gray-200 text-gray-700' : 'bg-yellow-100 text-yellow-800'}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr><td colSpan={5} className="py-4 text-center text-gray-500">No books have been issued yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inventory Status */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 flex items-center"><Search className="mr-2" size={20} /> Library Inventory</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="py-2 px-4 text-left border-b">ISBN / Barcode</th>
                <th className="py-2 px-4 text-left border-b">Title</th>
                <th className="py-2 px-4 text-left border-b">Author</th>
                <th className="py-2 px-4 text-left border-b">Available / Total</th>
                <th className="py-2 px-4 text-left border-b">Location</th>
                <th className="py-2 px-4 text-left border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((b: any) => (
                <tr key={b.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-4 font-mono text-gray-600">{b.isbn}</td>
                  <td className="py-2 px-4 font-medium">{b.title}</td>
                  <td className="py-2 px-4 text-gray-600">{b.author}</td>
                  <td className="py-2 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${b.availableCopies > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {b.availableCopies} / {b.totalCopies}
                    </span>
                  </td>
                  <td className="py-2 px-4">{b.location}</td>
                  <td className="py-2 px-4">
                    <button 
                      onClick={() => handleDeleteBook(b.id)}
                      className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50"
                      title="Delete Book"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {books.length === 0 && (
                <tr><td colSpan={6} className="py-4 text-center text-gray-500">No books in inventory yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member Management */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 flex items-center"><Users className="mr-2" size={20} /> Member Management</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="py-2 px-4 text-left border-b">ID</th>
                <th className="py-2 px-4 text-left border-b">Name</th>
                <th className="py-2 px-4 text-left border-b">Email</th>
                <th className="py-2 px-4 text-left border-b">Role</th>
                <th className="py-2 px-4 text-left border-b">Department</th>
                <th className="py-2 px-4 text-left border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u: any) => (
                <tr key={u.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-4 text-gray-500">{u.id}</td>
                  <td className="py-2 px-4 font-bold text-gray-800">{u.name}</td>
                  <td className="py-2 px-4">{u.email}</td>
                  <td className="py-2 px-4">
                    <span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs font-semibold">{u.role}</span>
                  </td>
                  <td className="py-2 px-4">{u.department}</td>
                  <td className="py-2 px-4">
                    <button 
                      onClick={() => handleDeleteUser(u.id)}
                      className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50"
                      title="Remove Member"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={6} className="py-4 text-center text-gray-500">No members found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
