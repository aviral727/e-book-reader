import React from 'react';
import { BookOpen, Clock, Trash2 } from 'lucide-react';

function Library({ books, onBookSelect, onBookDelete }) {
  
  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  }

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">My Library</h2>
      
      {books.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <BookOpen size={64} className="mx-auto mb-4 text-gray-300" />
          <p className="text-xl">No books yet</p>
          <p className="mt-2">Upload a PDF to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((book, index) => (
            <div 
              key={index}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition p-4 border border-gray-200"
            >
              {/* Book Icon */}
              <div className="bg-blue-100 rounded-lg p-8 mb-4 flex items-center justify-center">
                <BookOpen size={48} className="text-blue-600" />
              </div>

              {/* Book Info */}
              <h3 className="font-semibold text-lg mb-2 truncate" title={book.name}>
                {book.name}
              </h3>
              
              <div className="text-sm text-gray-600 space-y-1 mb-4">
                <div className="flex items-center gap-2">
                  <Clock size={14} />
                  <span>{formatDate(book.uploadDate)}</span>
                </div>
                <div>
                  <span>Size: {formatFileSize(book.size)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => onBookSelect(book)}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
                >
                  Open
                </button>
                <button
                  onClick={() => onBookDelete(index)}
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Library;