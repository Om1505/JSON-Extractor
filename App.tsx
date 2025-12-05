import React, { useState, useCallback } from 'react';
import { FileUploader } from './components/FileUploader';
import { DataViewer } from './components/DataViewer';
import { analyzeImage } from './services/gemini';
import { AppStatus, ExtractionResult } from './types';

function App() {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const processImage = useCallback(async (file: File) => {
    try {
      setStatus(AppStatus.PROCESSING);
      setError(null);
      setResult(null);

      // Create preview
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);

      // Convert to Base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64Data = base64String.split(',')[1];
        const mimeType = file.type;

        try {
          const extractionResult = await analyzeImage(base64Data, mimeType);
          setResult(extractionResult);
          setStatus(AppStatus.SUCCESS);
        } catch (err: any) {
          setError(err.message || "Failed to analyze image");
          setStatus(AppStatus.ERROR);
        }
      };
      reader.onerror = () => {
        setError("Failed to read file");
        setStatus(AppStatus.ERROR);
      };
      reader.readAsDataURL(file);

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
      setStatus(AppStatus.ERROR);
    }
  }, []);

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setResult(null);
    setError(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              T
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">TableDigitizer</h1>
          </div>
          <div className="text-sm text-gray-500 hidden sm:block">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        
        {/* Hero / Intro */}
        {status === AppStatus.IDLE && (
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-10">
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
              Turn Handwriting into <span className="text-indigo-600">Data</span>
            </h2>
            <p className="text-lg text-gray-600">
              Upload a photo of any handwritten table, ledger, or logbook. We'll extract the data and convert it into a clean, downloadable spreadsheet instantly.
            </p>
          </div>
        )}

        {/* Upload Section */}
        {status === AppStatus.IDLE && (
          <div className="max-w-xl mx-auto">
             <FileUploader onFileSelect={processImage} />
          </div>
        )}

        {/* Processing State */}
        {status === AppStatus.PROCESSING && (
          <div className="max-w-3xl mx-auto flex flex-col items-center justify-center py-12 space-y-6">
             <div className="relative">
                {previewUrl && (
                  <img 
                    src={previewUrl} 
                    alt="Processing" 
                    className="h-48 w-auto object-contain rounded-lg shadow-lg opacity-50"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600"></div>
                </div>
             </div>
             <div className="text-center">
               <h3 className="text-xl font-semibold text-gray-800">Analyzing Image...</h3>
               <p className="text-gray-500 mt-2">Identifying rows, reading handwriting, and structuring data.</p>
             </div>
          </div>
        )}

        {/* Results Section */}
        {(status === AppStatus.SUCCESS || status === AppStatus.ERROR) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Image Preview */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-4">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Original Image</h3>
                {previewUrl && (
                   <div className="relative group cursor-zoom-in" onClick={() => window.open(previewUrl, '_blank')}>
                      <img 
                        src={previewUrl} 
                        alt="Original" 
                        className="w-full h-auto rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                         <span className="text-white text-xs bg-black bg-opacity-50 px-2 py-1 rounded">Click to expand</span>
                      </div>
                   </div>
                )}
              </div>
               <button 
                onClick={handleReset}
                className="w-full py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 hover:text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Upload New Image
              </button>
            </div>

            {/* Right Column: Data or Error */}
            <div className="lg:col-span-2">
              {status === AppStatus.ERROR ? (
                <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-lg">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-lg font-medium text-red-800">Processing Error</h3>
                      <div className="mt-2 text-sm text-red-700">
                        <p>{error}</p>
                        <p className="mt-2">Try ensuring the image is clear, well-lit, and the handwriting is legible.</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <DataViewer data={result?.data || []} />
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;