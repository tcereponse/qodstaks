import React, { useState } from 'react';
import { Download, FileText, FolderTree, CheckCircle } from 'lucide-react';
import { ConversionResult, ProjectStructure } from '../types';
import JSZip from 'jszip'; // For type checking only, unused in runtime here if logic in service

interface ResultViewProps {
  result: ConversionResult;
}

export const ResultView: React.FC<ResultViewProps> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<'prompt' | 'tree'>('prompt');

  const handleDownload = () => {
    const url = window.URL.createObjectURL(result.zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'converted_skills.zip';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Success Banner */}
      <div className="bg-emerald-500/10 border border-emerald-500/50 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle size={24} />
          </div>
          <div>
            <h3 className="text-emerald-100 font-semibold text-lg">Conversion Complete</h3>
            <p className="text-emerald-400/60 text-sm">Your specs have been transformed into skills.</p>
          </div>
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-lg shadow-emerald-900/20"
        >
          <Download size={20} />
          Download .zip
        </button>
      </div>

      {/* Preview Area */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col h-[500px]">
        {/* Tabs */}
        <div className="flex border-b border-slate-700 bg-slate-800/50">
          <button
            onClick={() => setActiveTab('prompt')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'prompt' ? 'bg-slate-800 text-indigo-400 border-t-2 border-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <FileText size={16} />
            AGENT_START_PROMPT.md
          </button>
          <button
            onClick={() => setActiveTab('tree')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'tree' ? 'bg-slate-800 text-indigo-400 border-t-2 border-indigo-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <FolderTree size={16} />
            File Structure
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-0 bg-slate-950/50">
          {activeTab === 'prompt' ? (
            <div className="p-6">
              <pre className="text-sm text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
                {result.agentPrompt}
              </pre>
            </div>
          ) : (
            <div className="p-6">
              <FileTree structure={result.structure} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const FileTree = ({ structure }: { structure: ProjectStructure }) => {
  const paths = Object.keys(structure.files).sort();
  
  return (
    <div className="font-mono text-sm text-slate-400 space-y-1">
      <div className="flex items-center gap-2 text-indigo-400">
        <FolderTree size={16} />
        <span>converted_skills.zip</span>
      </div>
      <div className="pl-4 border-l border-slate-800 ml-2 space-y-1">
        {paths.map((path) => {
          const parts = path.split('/');
          const isFolder = path.endsWith('/');
          const name = parts[parts.length - 1] || parts[parts.length - 2]; // handle trailing slash
          const depth = parts.length - 1;
          
          return (
            <div key={path} className="flex items-center gap-2 hover:text-slate-200 py-0.5">
              <span className="text-slate-700">{'├' + '─'.repeat(depth > 0 ? 1 : 1)}</span>
              {path.includes('SKILL') ? (
                <span className="text-amber-400">⚡ {name}</span>
              ) : (
                <span>{name}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
