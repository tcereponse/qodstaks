import React, { useRef, useState } from 'react';
import { Upload, FileArchive, X } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onClear: () => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect, selectedFile, onClear }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.zip')) {
        onFileSelect(file);
      } else {
        alert("Please upload a .zip file");
      }
    }
  };

  if (selectedFile) {
    return (
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 flex items-center justify-between animate-fade-in">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <FileArchive size={24} />
          </div>
          <div>
            <h3 className="text-slate-200 font-medium">{selectedFile.name}</h3>
            <p className="text-slate-500 text-sm">{(selectedFile.size / 1024).toFixed(1)} KB</p>
          </div>
        </div>
        <button 
          onClick={onClear}
          className="p-2 hover:bg-slate-700 rounded-full text-slate-400 hover:text-red-400 transition-colors"
        >
          <X size={20} />
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-300
        ${isDragging 
          ? 'border-indigo-500 bg-indigo-500/10' 
          : 'border-slate-700 bg-slate-900/50 hover:border-slate-500 hover:bg-slate-800/50'}
      `}
    >
      <input 
        type="file" 
        ref={inputRef} 
        onChange={(e) => e.target.files && onFileSelect(e.target.files[0])}
        accept=".zip"
        className="hidden" 
      />
      <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 text-slate-400 group-hover:text-indigo-400 transition-colors">
        <Upload size={32} />
      </div>
      <h3 className="text-lg font-medium text-slate-200 mb-2">Upload Specs Archive</h3>
      <p className="text-slate-500 text-center max-w-xs">
        Drag & drop your <span className="font-mono text-indigo-400">specs.zip</span> here, or click to browse.
      </p>
    </div>
  );
};
