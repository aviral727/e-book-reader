import React, { useRef } from 'react';
import { Upload } from 'lucide-react';
import { storePDF } from '../utils/pdfStorage';

function FileUpload({ onFileSelect }) {
  const fileInputRef = useRef(null);

  // Handle file selection
  function handleFileChange(event) {
    const file = event.target.files[0];
    
    // Check if it's a PDF
    if (file && file.type === 'application/pdf') {
      // Generate unique ID for this book
      const bookId = `book-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Read the file as ArrayBuffer
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target.result;
          console.log('Storing PDF with ID:', bookId, 'Size:', arrayBuffer.byteLength);
          
          // Store the PDF in IndexedDB
          await storePDF(bookId, arrayBuffer);
          console.log('PDF stored successfully');
          
          // Pass file info back to parent component (without the large PDF data)
          const bookInfo = {
            id: bookId,
            name: file.name,
            size: file.size,
            uploadDate: new Date().toISOString()
          };
          console.log('Calling onFileSelect with:', bookInfo);
          onFileSelect(bookInfo);
        } catch (error) {
          console.error('Error storing PDF:', error);
          alert('Error storing PDF: ' + error.message);
        }
      };
      reader.onerror = () => {
        console.error('FileReader error:', reader.error);
        alert('Error reading file');
      };
      reader.readAsArrayBuffer(file);
    } else {
      alert('Please select a PDF file');
    }
  }

  // Trigger the hidden file input when button is clicked
  function handleButtonClick() {
    fileInputRef.current.click();
  }

  return (
    <div className="p-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".pdf"
        className="hidden"
      />
      
      <button
        onClick={handleButtonClick}
        className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
      >
        <Upload size={20} />
        Upload PDF
      </button>
    </div>
  );
}

export default FileUpload;