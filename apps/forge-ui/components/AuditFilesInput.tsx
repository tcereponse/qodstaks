import React, { useRef } from 'react';
import { FilePlus2, X, FileText, FileArchive } from 'lucide-react';

interface AuditFilesInputProps {
  files: File[];
  onFilesAdded: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
}

export const AuditFilesInput: React.FC<AuditFilesInputProps> = ({ files, onFilesAdded, onRemoveFile }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesAdded(Array.from(e.target.files));
    }
  };

  return (
    <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <FilePlus2 className="text-amber-400" size={20} />
        <div>
          <h3 className="text-slate-200 font-semibold">Audit & Vision Prompts (Optional)</h3>
          <p className="text-slate-500 text-xs mt-1">Upload extra .md files or a zip containing audit prompts.</p>
        </div>
      </div>

      <div className="space-y-3">
        {files.map((file, idx) => (
          <div key={idx} className="flex items-center justify-between bg-slate-800 rounded-lg p-3 text-sm">
            <div className="flex items-center gap-2 text-slate-300">
               {file.name.endsWith('.zip') ? <FileArchive size={16} className="text-indigo-400"/> : <FileText size={16} className="text-slate-400"/>}
               <span>{file.name}</span>
               <span className="text-slate-600 text-xs ml-2">({(file.size / 1024).toFixed(1)} KB)</span>
            </div>
            <button 
              onClick={() => onRemoveFile(idx)}
              className="text-slate-500 hover:text-red-400 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        ))}

        <button
          onClick={() => inputRef.current?.click()}
          className="w-full border border-dashed border-slate-700 hover:border-slate-500 hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 py-3 rounded-lg flex items-center justify-center gap-2 text-sm transition-all"
        >
          <FilePlus2 size={16} />
          Add Files (.md, .zip)
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".md,.zip"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
};
