import React, { useState, useEffect } from 'react';
import Library from './components/Library';
import PdfViewer from './components/PdfViewer';
import FileUpload from './components/FileUpload';
import { ArrowLeft } from 'lucide-react';

function App() {
  // State: list of all books
  const [books, setBooks] = useState([]);
  
  // State: currently selected book (null means show library)
  const [currentBook, setCurrentBook] = useState(null);
  
  // Track if initial load has completed
  const [isLoaded, setIsLoaded] = useState(false);

  // Load books from localStorage when app starts
  useEffect(() => {
    const savedBooks = localStorage.getItem('ebook-library');
    console.log('Saved books from storage:', savedBooks);
    if (savedBooks) {
      const booksData = JSON.parse(savedBooks);
      console.log('Parsed books:', booksData);
      setBooks(booksData);
    }
    setIsLoaded(true); // Mark that initial load is complete
  }, []);

  // Save books to localStorage whenever they change (but not on initial mount)
  useEffect(() => {
    if (isLoaded) {
      console.log('Saving books to storage:', books);
      localStorage.setItem('ebook-library', JSON.stringify(books));
    }
  }, [books, isLoaded]);

  // Add a new book to the library
  function handleFileSelect(fileInfo) {
    setBooks(prevBooks => [...prevBooks, fileInfo]);
  }

  // Open a book in the reader
  function handleBookSelect(book) {
    setCurrentBook(book);
  }

  // Go back to library view
  function handleBackToLibrary() {
    setCurrentBook(null);
  }

  // Delete a book from the library
  function handleBookDelete(index) {
    if (window.confirm('Are you sure you want to delete this book?')) {
      setBooks(prevBooks => prevBooks.filter((_, i) => i !== index));
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-blue-600 text-white p-4 shadow-md">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            {currentBook && (
              <button
                onClick={handleBackToLibrary}
                className="p-2 hover:bg-blue-700 rounded transition"
              >
                <ArrowLeft size={24} />
              </button>
            )}
            <h1 className="text-2xl font-bold">
              {currentBook ? currentBook.name : 'My Ebook Reader'}
            </h1>
          </div>
          {!currentBook && <FileUpload onFileSelect={handleFileSelect} />}
        </div>
      </header>

      {/* Main Content */}
      <main>
        {currentBook ? (
          <PdfViewer fileUrl={currentBook.url} bookName={currentBook.id || currentBook.name} />
        ) : (
          <Library
            books={books}
            onBookSelect={handleBookSelect}
            onBookDelete={handleBookDelete}
          />
        )}
      </main>
    </div>
  );
}

export default App;