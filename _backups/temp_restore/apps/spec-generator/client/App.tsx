import React, { useState } from 'react';
import { TargetEngine, TargetRuntime, ConversionConfig, ConversionResult } from './types';
import { processConversion } from './services/conversionService';
import { UploadZone } from './components/UploadZone';
import { AuditFilesInput } from './components/AuditFilesInput';
import { ConfigPanel } from './components/ConfigPanel';
import { ResultView } from './components/ResultView';
import { ForgeView } from './components/ForgeView';
import { Loader2, ArrowRight, Zap, Wand2, Box } from 'lucide-react';

function App() {
  // State
  const [activeTab, setActiveTab] = useState<'forge' | 'factory'>('forge');
  const [step, setStep] = useState<'upload' | 'config' | 'processing' | 'result'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [auditFiles, setAuditFiles] = useState<File[]>([]);
  const [config, setConfig] = useState<ConversionConfig>({
    targetEngine: TargetEngine.PHASER_2D,
    runtimes: [TargetRuntime.GEMINI, TargetRuntime.CLAUDE, TargetRuntime.OPENAI]
  });
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Handlers
  const handleSpecsGenerated = async (zipBlob: Blob) => {
    const generatedFile = new File([zipBlob], "nuclear-project-scaffold.zip", { type: "application/zip" });
    setFile(generatedFile);

    try {
      // Stage 2 & 3 Process
      const conversionResult = await processConversion(generatedFile, [], config);
      setResult(conversionResult);

      // STAGE 3: AUTOMATED DOWNLOAD
      const url = window.URL.createObjectURL(conversionResult.zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `forged-nuclear-project.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      setStep('result');
    } catch (err) {
      console.error(err);
      setError("Protocole compromis : Échec de la transformation des artifacts.");
      setStep('config');
    }
  };

  const handleFileSelect = (selected: File) => {
    setFile(selected);
    setStep('config');
    setError(null);
  };

  const handleClearFile = () => {
    setFile(null);
    setAuditFiles([]);
    setStep('upload');
    setResult(null);
  };

  const handleAddAuditFiles = (newFiles: File[]) => {
    setAuditFiles(prev => [...prev, ...newFiles]);
  };

  const handleRemoveAuditFile = (index: number) => {
    setAuditFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleConvert = async () => {
    if (!file) return;

    setStep('processing');
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const conversionResult = await processConversion(file, auditFiles, config);
      setResult(conversionResult);
      setStep('result');
    } catch (err) {
      console.error(err);
      setError("Failed to process the files. Please ensure they are valid.");
      setStep('config');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg shadow-lg shadow-indigo-500/20">
              <Zap className="text-white" size={20} fill="currentColor" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">EditQuest AI Forge</h1>
          </div>

          {step === 'upload' && (
            <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setActiveTab('forge')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'forge' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Wand2 size={16} /> Forge
              </button>
              <button
                onClick={() => setActiveTab('factory')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'factory' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Box size={16} /> Factory
              </button>
            </div>
          )}

          <div className="text-sm font-medium text-slate-500 hidden sm:block">v2.0.0 (Industrial)</div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12">

        {/* Progress Stepper */}
        {step !== 'result' && (
          <div className="flex items-center justify-center mb-12 gap-4 text-sm font-medium">
            <span className={`${step === 'upload' ? 'text-indigo-400' : 'text-slate-400'}`}>1. Input</span>
            <span className="text-slate-700">→</span>
            <span className={`${step === 'config' ? 'text-indigo-400' : 'text-slate-400'}`}>2. Configure</span>
            <span className="text-slate-700">→</span>
            <span className={`${step === 'processing' ? 'text-indigo-400' : 'text-slate-400'}`}>3. Forging</span>
            <span className="text-slate-700">→</span>
            <span className={`${step === 'result' ? 'text-indigo-400' : 'text-slate-400'}`}>4. Ready</span>
          </div>
        )}

        <div className="space-y-8">

          {/* Section 1: Forge vs Manual Factory */}
          {step === 'upload' && (
            <>
              {activeTab === 'forge' ? (
                <ForgeView onSpecsGenerated={handleSpecsGenerated} />
              ) : (
                <UploadZone
                  onFileSelect={handleFileSelect}
                  selectedFile={file}
                  onClear={handleClearFile}
                />
              )}
            </>
          )}

          {/* Section 2: Config & Action */}
          {step !== 'upload' && step !== 'result' && (
            <section className="animate-in slide-in-from-bottom-4 fade-in duration-500 space-y-8">
              <ConfigPanel config={config} onChange={setConfig} />

              <AuditFilesInput
                files={auditFiles}
                onFilesAdded={handleAddAuditFiles}
                onRemoveFile={handleRemoveAuditFile}
              />

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={handleConvert}
                disabled={step === 'processing'}
                className={`
                  w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all
                  ${step === 'processing'
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/50 hover:shadow-indigo-900/70 hover:-translate-y-0.5'}
                `}
              >
                {step === 'processing' ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Forging Skills...
                  </>
                ) : (
                  <>
                    Convert Specs to Skills
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </section>
          )}

          {/* Section 3: Results */}
          {step === 'result' && result && (
            <ResultView result={result} />
          )}

          {step === 'result' && (
            <div className="flex justify-center mt-8">
              <button
                onClick={handleClearFile}
                className="px-6 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white hover:border-slate-700 text-sm font-medium transition-all"
              >
                Start New Project
              </button>
            </div>
          )}

        </div>
      </main>

      <footer className="border-t border-slate-800 py-8 text-center text-slate-600 text-sm bg-slate-950/30">
        <p>EditQuest Industrial AI Ecosystem. Powered by DeepSeek & Nucleus.</p>
      </footer>
    </div>
  );
}

export default App;