import React, { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { getPDF } from '../utils/pdfStorage';

// Configure PDF.js worker - use local file instead of CDN
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.js';

function PdfViewer({ fileUrl, bookName }) {
  const [numPages, setNumPages] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [bookmarks, setBookmarks] = useState([]);
  const [pdfData, setPdfData] = useState(fileUrl);
  const [isBookmarksLoaded, setIsBookmarksLoaded] = useState(false);

  // Load PDF from IndexedDB if it's a local book
  useEffect(() => {
    console.log('PdfViewer mounted with bookName:', bookName);
    if (bookName && bookName.startsWith('book-')) {
      console.log('Loading PDF from IndexedDB for bookName:', bookName);
      // This is a local PDF stored in IndexedDB
      getPDF(bookName).then(data => {
        console.log('getPDF returned data:', data ? 'ArrayBuffer' : 'null');
        if (data) {
          // Create a blob from the ArrayBuffer and convert to object URL
          const blob = new Blob([data], { type: 'application/pdf' });
          const objectUrl = URL.createObjectURL(blob);
          console.log('Created object URL:', objectUrl);
          setPdfData(objectUrl);
        } else {
          console.log('No PDF data found in storage, using fileUrl:', fileUrl);
          setPdfData(fileUrl);
        }
      }).catch(err => console.error('Error loading PDF from storage:', err));
    } else {
      console.log('Using fileUrl directly:', fileUrl);
      setPdfData(fileUrl);
    }
  }, [bookName, fileUrl]);

  // Load bookmarks and reading progress when component mounts
  useEffect(() => {
    const storageKey = `bookmarks-${bookName}`;
    console.log('Loading bookmarks with key:', storageKey);
    const savedBookmarks = localStorage.getItem(storageKey);
    console.log('Saved bookmarks from storage:', savedBookmarks);
    if (savedBookmarks) {
      const parsedBookmarks = JSON.parse(savedBookmarks);
      console.log('Parsed bookmarks:', parsedBookmarks);
      setBookmarks(parsedBookmarks);
    } else {
      console.log('No bookmarks found');
      setBookmarks([]);
    }

    const progressKey = `progress-${bookName}`;
    console.log('Loading progress with key:', progressKey);
    const savedProgress = localStorage.getItem(progressKey);
    console.log('Saved progress from storage:', savedProgress);
    if (savedProgress) {
      setCurrentPage(parseInt(savedProgress));
    }
    
    setIsBookmarksLoaded(true);
  }, [bookName]);

  // Save reading progress whenever page changes
  useEffect(() => {
    if (currentPage && bookName) {
      const progressKey = `progress-${bookName}`;
      localStorage.setItem(progressKey, currentPage.toString());
    }
  }, [currentPage, bookName]);

  // Save bookmarks whenever they change (but not until initial load completes)
  useEffect(() => {
    if (bookName && isBookmarksLoaded) {
      const storageKey = `bookmarks-${bookName}`;
      console.log('Saving bookmarks with key:', storageKey, 'Value:', bookmarks);
      localStorage.setItem(storageKey, JSON.stringify(bookmarks));
    }
  }, [bookmarks, bookName, isBookmarksLoaded]);

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
  }

  function goToPrevPage() {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  }

  function goToNextPage() {
    setCurrentPage((prev) => Math.min(prev + 1, numPages));
  }

  function goToPage(pageNum) {
    setCurrentPage(pageNum);
  }

  // Check if current page is bookmarked
  function isPageBookmarked() {
    return bookmarks.includes(currentPage);
  }

  // Toggle bookmark for current page
  function toggleBookmark() {
    if (isPageBookmarked()) {
      setBookmarks(bookmarks.filter(page => page !== currentPage));
    } else {
      setBookmarks([...bookmarks, currentPage].sort((a, b) => a - b));
    }
  }

  return (
    <div className="flex">
      {/* Sidebar with bookmarks */}
      <div className="w-64 bg-white shadow-lg p-4 h-screen overflow-y-auto">
        <h3 className="font-bold text-lg mb-4">Bookmarks</h3>
        {bookmarks.length === 0 ? (
          <p className="text-gray-500 text-sm">No bookmarks yet</p>
        ) : (
          <ul className="space-y-2">
            {bookmarks.map(pageNum => (
              <li key={pageNum}>
                <button
                  onClick={() => goToPage(pageNum)}
                  className={`w-full text-left px-3 py-2 rounded hover:bg-blue-50 transition ${
                    currentPage === pageNum ? 'bg-blue-100 font-semibold' : ''
                  }`}
                >
                  Page {pageNum}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Main PDF viewer */}
      <div className="flex-1 flex flex-col items-center p-4 bg-gray-100 overflow-y-auto">
        <div className="bg-white shadow-lg rounded-lg p-6 max-w-4xl">
          <Document
            file={pdfData}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={<div className="text-center p-8">Loading PDF...</div>}
            error={<div className="text-center p-8 text-red-600">Failed to load PDF</div>}
          >
            <Page 
              pageNumber={currentPage}
              renderTextLayer={true}
              renderAnnotationLayer={true}
              width={800}
            />
          </Document>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between mt-4 p-4 bg-gray-50 rounded">
            <button
              onClick={goToPrevPage}
              disabled={currentPage <= 1}
              className="px-4 py-2 bg-blue-500 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600"
            >
              Previous
            </button>

            <div className="flex items-center gap-4">
              <span className="font-medium">
                Page {currentPage} of {numPages}
              </span>
              
              <button
                onClick={toggleBookmark}
                className={`p-2 rounded transition ${
                  isPageBookmarked() 
                    ? 'bg-yellow-400 hover:bg-yellow-500' 
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
                title={isPageBookmarked() ? 'Remove bookmark' : 'Add bookmark'}
              >
                {isPageBookmarked() ? (
                  <BookmarkCheck size={20} />
                ) : (
                  <Bookmark size={20} />
                )}
              </button>
            </div>

            <button
              onClick={goToNextPage}
              disabled={currentPage >= numPages}
              className="px-4 py-2 bg-blue-500 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PdfViewer;