/**
 * BouziCars — Document Upload Component
 * Drag and drop with preview, progress, and validation.
 */
import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, FileText, Image, CheckCircle, AlertCircle } from 'lucide-react';
import { documentService } from '../../services/api';
import { MAX_FILE_SIZE, ACCEPTED_FILE_TYPES } from '../../constants';
import { toast } from 'react-toastify';
import { Button } from '../common';
import { getFileUrl } from '../../utils/helpers';

export default function DocumentUpload({ documentType, label, currentPath, onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(!!currentPath);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const validateFile = (f) => {
    if (!ACCEPTED_FILE_TYPES.includes(f.type)) {
      toast.error('Only JPG, PNG, and PDF files are accepted');
      return false;
    }
    if (f.size > MAX_FILE_SIZE) {
      toast.error('File size must be under 5MB');
      return false;
    }
    return true;
  };

  const handleFileSelect = useCallback((f) => {
    if (!validateFile(f)) return;
    setFile(f);
    setUploaded(false);
    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(f);
    } else {
      setPreview(null);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFileSelect(f);
  }, [handleFileSelect]);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', documentType);
      await documentService.upload(formData);
      setUploaded(true);
      toast.success(`${label} uploaded successfully!`);
      onUploadSuccess?.();
    } catch (err) {
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
    setUploaded(false);
  };

  return (
    <div className="space-y-3">
      <label className="input-label">{label}</label>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !file && inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${dragOver ? 'border-primary-400 bg-primary-50/50' : uploaded ? 'border-accent-400 bg-accent-50/30' : 'border-[var(--border-primary)] hover:border-primary-300'
          }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          onChange={(e) => e.target.files[0] && handleFileSelect(e.target.files[0])}
          className="hidden"
        />

        {file ? (
          <div className="flex items-center gap-4">
            {preview ? (
              <img src={preview} alt="Preview" className="w-16 h-16 object-cover rounded-lg" />
            ) : (
              <div className="w-16 h-16 rounded-lg bg-[var(--bg-tertiary)] flex items-center justify-center">
                <FileText className="w-6 h-6 text-ghost"  />
              </div>
            )}
            <div className="flex-1 text-left">
              <p className="text-sm font-medium truncate text-foreground" >{file.name}</p>
              <p className="text-xs text-ghost" >{(file.size / 1024).toFixed(1)} KB</p>
              {uploaded && (
                <div className="flex items-center gap-1 text-accent-500 text-xs font-medium mt-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Uploaded
                </div>
              )}
            </div>
            <button onClick={(e) => { e.stopPropagation(); removeFile(); }} className="p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)]">
              <X className="w-4 h-4 text-ghost"  />
            </button>
          </div>
        ) : uploaded ? (
          <div className="flex flex-col items-center">
            {currentPath?.toLowerCase().endsWith('.pdf') ? (
              <div className="w-20 h-20 bg-accent-50 rounded-xl flex items-center justify-center mb-3">
                <FileText className="w-10 h-10 text-accent-500" />
              </div>
            ) : (
              <div className="w-full h-32 mb-3 rounded-xl overflow-hidden border border-border-subtle">
                <img src={getFileUrl(currentPath)} alt={label} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-accent-500" />
                <span className="text-sm font-medium text-accent-600">Uploaded</span>
              </div>
              <button 
                type="button"
                onClick={(e) => { e.stopPropagation(); window.open(getFileUrl(currentPath), '_blank'); }}
                className="text-xs font-semibold text-primary-600 hover:underline px-2 py-1 bg-primary-50 rounded-md"
              >
                View
              </button>
            </div>
            <p className="text-xs text-ghost mt-2" >Click or drag to replace</p>
          </div>
        ) : (
          <div className="space-y-2">
            <Upload className="w-8 h-8 mx-auto text-ghost"  />
            <p className="text-sm font-medium text-muted" >
              Drop file here or click to browse
            </p>
            <p className="text-xs text-ghost" >JPG, PNG, PDF — Max 5MB</p>
          </div>
        )}
      </div>

      {/* Upload button */}
      {file && !uploaded && (
        <Button onClick={handleUpload} loading={uploading} variant="accent" size="sm" className="w-full">
          Upload {label}
        </Button>
      )}
    </div>
  );
}
