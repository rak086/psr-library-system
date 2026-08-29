import { useState, useEffect } from 'react';
import api from '../api';
import { BookOpen, Search, Clock, AlertCircle, RefreshCw } from 'lucide-react';

export default function MemberDashboard({ user }: { user: any }) {
  const [books, setBooks] = useState([]);
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = () => {
    api.get('/books').then(res => setBooks(res.data)).catch(console.error);
    api.get(`/borrowing/user/${user.id}`).then(res => setBorrowedBooks(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchData();
  }, [user.id]);

  const filteredBooks = books.filter((b: any) => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleIssue = (bookId: number) => {
    api.post('/borrowing/issue', { userId: user.id, bookId: bookId })
      .then(() => {
        fetchData(); // Refresh list to update available copies and my books
      })
      .catch(err => {
        alert("Failed to issue book. " + (err.response?.data?.message || err.message));
      });
  };

  const handleReturn = (recordId: number) => {
    if(window.confirm("Return this book?")) {
      api.post(`/borrowing/return/${recordId}`)
        .then(() => {
           fetchData();
           alert("Book returned successfully!");
        })
        .catch(err => alert("Failed to return book."));
    }
  };

  const handleRenew = (recordId: number) => {
    if(window.confirm("Request renewal for this book? (+15 days)")) {
      api.post(`/borrowing/renew/${recordId}`)
        .then(() => {
           fetchData();
           alert("Book renewed successfully!");
        })
        .catch(err => alert("Failed to renew book."));
    }
  };

  // Calculate if a book is overdue
  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2 flex items-center">
        <BookOpen className="mr-2 text-blue-600" /> Student/Faculty Dashboard
      </h2>
      
      {/* My Borrowed Books & Fines */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Clock className="mr-2" size={20} /> My Borrowed Books & Fines
        </h3>
        
        {borrowedBooks.length === 0 ? (
          <p className="text-gray-500">You haven't borrowed any books yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="py-2 px-4 text-left border-b">Book Title</th>
                  <th className="py-2 px-4 text-left border-b">Issue Date</th>
                  <th className="py-2 px-4 text-left border-b">Due Date</th>
                  <th className="py-2 px-4 text-left border-b">Status</th>
                  <th className="py-2 px-4 text-left border-b">Fine Amount</th>
                  <th className="py-2 px-4 text-left border-b">Actions</th>
                </tr>
              </thead>
              <tbody>
                {borrowedBooks.map((record: any) => (
                  <tr key={record.id} className="border-b hover:bg-gray-50">
                    <td className="py-2 px-4 font-medium">{record.book.title}</td>
                    <td className="py-2 px-4">{record.issueDate}</td>
                    <td className="py-2 px-4">
                      <span className={record.status === 'BORROWED' && isOverdue(record.dueDate) ? 'text-red-600 font-bold' : ''}>
                        {record.dueDate}
                      </span>
                    </td>
                    <td className="py-2 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        record.status === 'RETURNED' ? 'bg-gray-100 text-gray-700' : 
                        (isOverdue(record.dueDate) ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700')
                      }`}>
                        {record.status === 'BORROWED' && isOverdue(record.dueDate) ? 'OVERDUE' : record.status}
                      </span>
                    </td>
                    <td className="py-2 px-4 font-medium">
                      {record.fineAmount > 0 ? (
                        <span className="text-red-600 flex items-center">
                          <AlertCircle size={14} className="mr-1"/> ₹{record.fineAmount}
                        </span>
                      ) : (
                        <span className="text-gray-500">₹0</span>
                      )}
                    </td>
                    <td className="py-2 px-4">
                      {record.status === 'BORROWED' && (
                         <div className="flex space-x-2">
                           <button 
                              onClick={() => handleReturn(record.id)}
                              className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium bg-blue-50 px-2 py-1 rounded"
                           >
                             <RefreshCw size={14} className="mr-1"/> Return
                           </button>
                           <button 
                              onClick={() => handleRenew(record.id)}
                              className="flex items-center text-green-600 hover:text-green-800 text-sm font-medium bg-green-50 px-2 py-1 rounded"
                           >
                             Renew
                           </button>
                         </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Search Catalog */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Search className="mr-2" size={20} /> Library Catalog
        </h3>
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input 
            type="text" 
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 sm:text-sm"
            placeholder="Search catalog by title, author, or category..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredBooks.map((b: any) => (
            <div key={b.id} className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition">
              <div className="bg-gray-50 p-4 border-b">
                <h3 className="font-bold text-lg text-gray-900 truncate">{b.title}</h3>
                <p className="text-sm text-gray-600">by {b.author}</p>
              </div>
              <div className="p-4 space-y-2 text-sm">
                <p><span className="font-medium">Category:</span> {b.category}</p>
                <p><span className="font-medium">Location:</span> {b.location}</p>
                <div className="flex justify-between items-center pt-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${b.availableCopies > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {b.availableCopies > 0 ? `${b.availableCopies} Available` : 'Checked Out'}
                  </span>
                  
                  <button 
                    onClick={() => handleIssue(b.id)}
                    disabled={b.availableCopies === 0}
                    className={`px-4 py-1.5 rounded text-sm font-medium ${
                      b.availableCopies > 0 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    Issue Book
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredBooks.length === 0 && (
            <div className="col-span-full py-10 text-center text-gray-500">
              No books found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
