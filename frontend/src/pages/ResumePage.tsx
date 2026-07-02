import React, { useState, useRef } from 'react';
import { resumeAPI, aiAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Upload, CheckCircle, AlertCircle, FileText, Loader, Plus } from 'lucide-react';

const ResumePage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [atsResult, setAtsResult] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ✅ This opens the file dialog
  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    setError('');
    if (!selected) return;

    if (!selected.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a PDF file only.');
      toast.error('Only PDF files allowed.');
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError('File too large. Max 10MB.');
      return;
    }

    setFile(selected);
    setUploadResult(null);
    setAtsResult(null);
    toast.success('File selected: ' + selected.name);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const dropped = e.dataTransfer.files[0];
    if (!dropped) return;
    if (!dropped.name.toLowerCase().endsWith('.pdf')) {
      setError('Please drop a PDF file.');
      return;
    }
    setFile(dropped);
    setError('');
    toast.success('File dropped: ' + dropped.name);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a PDF file first.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('resume', file);

      console.log('Uploading:', file.name, file.size);
      const res = await resumeAPI.upload(formData);
      console.log('Upload response:', res.data);

      setUploadResult(res.data);
      toast.success(`✅ Uploaded! Found ${res.data.skillCount} skills.`);

      // Auto ATS analysis if text was extracted
      if (res.data.textLength > 50 && res.data.resume?.extracted_text) {
        setAnalyzing(true);
        try {
          const atsRes = await aiAPI.analyzeATS({
            resume_text: res.data.resume.extracted_text
          });
          setAtsResult(atsRes.data);
          toast.success('ATS analysis complete!');
        } catch (atsErr: any) {
          console.error('ATS error:', atsErr);
          toast.error('ATS analysis failed. Check your Gemini API key.');
        } finally {
          setAnalyzing(false);
        }
      }

    } catch (err: any) {
      console.error('Upload error:', err);
      const msg = err.response?.data?.error || err.message || 'Upload failed.';
      setError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Resume & ATS Analyzer
      </h1>

      {/* Upload Card */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Upload Your Resume (PDF)
        </h2>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        {/* Drop Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          style={{ cursor: 'pointer' }}
          onClick={openFilePicker}
          className={`border-2 border-dashed rounded-xl p-10 text-center transition-all duration-200
            ${file
              ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700/40'
            }`}
        >
          {file ? (
            <div className="flex flex-col items-center gap-3">
              <FileText size={48} className="text-blue-500" />
              <div>
                <p className="font-semibold text-blue-700 dark:text-blue-400 text-lg">
                  {file.name}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <p className="text-xs text-gray-400">Click to change file</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <Upload size={48} className="text-gray-400" />
              <div>
                <p className="font-semibold text-gray-700 dark:text-gray-300 text-lg">
                  Click here to select your PDF
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  or drag and drop your resume here
                </p>
              </div>
              <p className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
                PDF only • Max 10MB
              </p>
            </div>
          )}
        </div>

        {/* Also add a regular button to open file picker as backup */}
        {!file && (
          <button
            type="button"
            onClick={openFilePicker}
            className="mt-3 w-full border-2 border-blue-500 text-blue-600 dark:text-blue-400 
                       font-medium py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 
                       transition-colors flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Browse & Select PDF File
          </button>
        )}

        {/* Error */}
        {error && (
          <div className="mt-3 flex items-center gap-2 text-red-600 bg-red-50 
                          dark:bg-red-900/20 rounded-lg px-4 py-3">
            <AlertCircle size={18} />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Upload Button */}
        <button
          type="button"
          onClick={handleUpload}
          disabled={uploading || !file}
          className="mt-4 w-full py-3 rounded-lg font-semibold text-white
                     flex items-center justify-center gap-2 transition-all duration-200
                     disabled:cursor-not-allowed
                     bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-600"
        >
          {uploading ? (
            <>
              <Loader className="animate-spin" size={20} />
              Uploading & Analyzing...
            </>
          ) : (
            <>
              <Upload size={20} />
              {file ? `Upload "${file.name}"` : 'Select a file first'}
            </>
          )}
        </button>

        {/* Status text */}
        {!file && (
          <p className="text-center text-sm text-gray-400 mt-2">
            👆 Click the box above or the "Browse" button to select your PDF
          </p>
        )}
        {file && !uploading && (
          <p className="text-center text-sm text-green-600 dark:text-green-400 mt-2">
            ✅ File ready — click Upload button to continue
          </p>
        )}
      </div>

      {/* Upload Result */}
      {uploadResult && (
        <div className="card border-green-200 dark:border-green-800">
          <div className="flex items-center gap-2 text-green-600 mb-4">
            <CheckCircle size={22} />
            <h2 className="text-lg font-semibold">Upload Successful!</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-blue-600">{uploadResult.skillCount}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Skills detected</p>
            </div>
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-purple-600">{uploadResult.savedSkillCount || uploadResult.skillCount}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Skills saved</p>
            </div>
          </div>

          {uploadResult.note && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 
                            dark:border-amber-800 rounded-lg px-4 py-3 mb-4">
              <p className="text-sm text-amber-700 dark:text-amber-400">
                ⚠️ {uploadResult.note}
              </p>
            </div>
          )}

          {uploadResult.extractedSkills?.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Skills added to your profile:
              </p>
              <div className="flex flex-wrap gap-2">
                {uploadResult.extractedSkills.map((skill: string) => (
                  <span key={skill}
                    className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 
                               dark:text-blue-400 px-3 py-1 rounded-full text-sm font-medium">
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ATS Analyzing */}
      {analyzing && (
        <div className="card text-center py-12">
          <Loader className="animate-spin text-blue-600 mx-auto mb-4" size={40} />
          <p className="text-gray-700 dark:text-gray-300 font-medium text-lg">
            Gemini AI is analyzing your resume...
          </p>
          <p className="text-sm text-gray-400 mt-2">This takes 15–30 seconds</p>
        </div>
      )}

      {/* ATS Result */}
      {atsResult && !analyzing && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            ATS Analysis Results
          </h2>

          <div className="flex items-center gap-6 mb-6">
            <div className="relative w-28 h-28 flex-shrink-0">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9" fill="none"
                  stroke="currentColor" strokeWidth="2"
                  className="text-gray-200 dark:text-gray-700" />
                <circle cx="18" cy="18" r="15.9" fill="none"
                  stroke="currentColor" strokeWidth="2.5"
                  strokeDasharray={`${atsResult.ats_score}, 100`}
                  className={atsResult.ats_score >= 70 ? 'text-green-500' :
                    atsResult.ats_score >= 50 ? 'text-yellow-500' : 'text-red-500'}
                  strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-2xl font-bold ${
                  atsResult.ats_score >= 70 ? 'text-green-600' :
                  atsResult.ats_score >= 50 ? 'text-yellow-600' : 'text-red-500'}`}>
                  {atsResult.ats_score}
                </span>
                <span className="text-xs text-gray-400">/100</span>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                ATS Score: {atsResult.ats_score}/100
              </p>
              <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
                {atsResult.overall_feedback}
              </p>
            </div>
          </div>

          {atsResult.suggestions?.length > 0 && (
            <div className="mb-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                💡 Suggestions to Improve
              </h3>
              <ul className="space-y-2">
                {atsResult.suggestions.map((s: string, i: number) => (
                  <li key={i}
                    className="flex items-start gap-2 text-sm text-gray-600 
                               dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 
                               rounded-lg px-3 py-2">
                    <span className="text-blue-500 font-bold">→</span> {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {atsResult.missing_keywords?.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                🔍 Missing Keywords
              </h3>
              <div className="flex flex-wrap gap-2">
                {atsResult.missing_keywords.map((kw: string) => (
                  <span key={kw}
                    className="bg-red-100 dark:bg-red-900/30 text-red-700 
                               dark:text-red-400 px-2 py-1 rounded-md text-xs font-medium">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResumePage;