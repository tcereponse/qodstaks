import React, { useState, useEffect } from 'react';
import { TargetEngine, TargetRuntime, ConversionConfig, ConversionResult, LogEntry } from './types';
import { processConversion } from './services/conversionService';
import { UploadZone } from './components/UploadZone';
import { AuditFilesInput } from './components/AuditFilesInput';
import { ConfigPanel } from './components/ConfigPanel';
import { ResultView } from './components/ResultView';
import { ForgeView } from './components/ForgeView';
import { TigerChat } from './components/TigerChat';
import { RetroView } from './components/RetroView';
import { MenuBar } from './components/MenuBar';
import { MasterDashboard } from './components/MasterDashboard';
import { FloatingTigerChat } from './components/FloatingTigerChat';
import { SettingsModal } from './components/SettingsModal';
import { Wand2, Box, Zap, ArrowRight, Loader2, Database, Layout, X, Settings } from 'lucide-react';

function App() {
  // State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'forge' | 'factory' | 'retrofit'>('dashboard');
  const [missions, setMissions] = useState<any[]>([]);
  const [step, setStep] = useState<'upload' | 'config' | 'processing' | 'result' | 'tiger' | 'retrofit'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [auditFiles, setAuditFiles] = useState<File[]>([]);
  const [config, setConfig] = useState<ConversionConfig>({
    projectName: "",
    targetEngine: "vanilla-web",
    isComplex: false,
    mode: 'forge'
  });
  const [retrofitPath, setRetrofitPath] = useState<string>(""); // will be filled when a project has been generated or imported
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inspirationSource, setInspirationSource] = useState<{ path: string; filters: string[] } | null>(null);

  const [isBuilding, setIsBuilding] = useState(false);
  const [isBuildingLive, setIsBuildingLive] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // States for persistent Forge process
  const [forgeStage, setForgeStage] = useState<'input' | 'proton' | 'ready' | 'factory' | 'complete'>('input');
  const [forgeLogs, setForgeLogs] = useState<LogEntry[]>([]);
  const [forgePrompt, setForgePrompt] = useState('');
  const [forgeProgress, setForgeProgress] = useState(0);

  const classifyLogType = (text: string): LogEntry['type'] => {
    const value = String(text || '').toLowerCase();
    if (value.includes('error') || value.includes('failed') || value.includes('échec') || value.includes('❌')) return 'error';
    if (value.includes('warning') || value.includes('warn') || value.includes('⚠️')) return 'warning';
    if (value.includes('success') || value.includes('forged successfully') || value.includes('✅')) return 'success';
    return 'info';
  };

  const updateForgeProgressFromLog = (text: string) => {
    const value = String(text || '').toLowerCase();
    if (value.includes('initiating project')) setForgeProgress(prev => Math.max(prev, 35));
    if (value.includes('generating blueprint')) setForgeProgress(prev => Math.max(prev, 45));
    if (value.includes('documentation & planning')) setForgeProgress(prev => Math.max(prev, 58));
    if (value.includes('alpha-skills')) setForgeProgress(prev => Math.max(prev, 68));
    if (value.includes('adding scaffold structure')) setForgeProgress(prev => Math.max(prev, 78));
    if (value.includes('project forged successfully')) setForgeProgress(prev => Math.max(prev, 92));
  };

  // Handlers
  const addForgeLog = (text: string, type: LogEntry['type'] = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setForgeLogs(prev => [...prev, { text, type, timestamp }]);
  };

  useEffect(() => {
    if (forgeStage !== 'proton') return;

    const es = new EventSource('/api/build/events');
    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data || '{}');
        const text = String(data.text || '').trim();
        if (!text) return;

        const isForgeEvent = /(\[FORGE|\[NUCLEAR|\[SKILLS|\[SCAFFOLD|Generating|Blueprint|Documentation|Alpha-Skills|Project forged successfully|INITIATING PROJECT|Forge execution failure|⚠️|❌|✅)/i.test(text);
        if (!isForgeEvent) return;

        addForgeLog(text, classifyLogType(text));
        updateForgeProgressFromLog(text);
      } catch {
      }
    };

    return () => es.close();
  }, [forgeStage]);

  const handleForgeCompleted = async (result: ConversionResult) => {
    setResult(result);
    if (result.projectPath) {
      setRetrofitPath(result.projectPath);
    }
    setForgeStage('complete');

    // AUTOMATION: Launch construction immediately if path is available
    if (result.projectPath) {
      addForgeLog(`[NUCLEAR CHAIN] Blueprints ready. Waiting for manual build trigger in Retrofit...`, 'success');
      // handleStartBuild(result.projectPath); // Disabled per user preference for manual control
      setActiveTab('retrofit');
    } else {
      setActiveTab('retrofit');
      setStep('tiger');
    }
  };

  const handleInitiateProtocol = async (confirmedFeatures: string[] = []) => {
    if (!forgePrompt.trim() || !config.projectName.trim()) return;

    // user may be looking at Retrofit from a previous run; clear to avoid scans
    setRetrofitPath("");
    // force view back to forge during generation
    setActiveTab('forge');

    setForgeStage('proton');
    setForgeLogs([]);
    setForgeProgress(5);
    addForgeLog(`Initiating Nuclear Protocol for project: ${config.projectName}`, 'info');

    const safeProjectName = (config.projectName || 'project').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const safeStackName = (config.targetEngine || 'stack').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const timestamp = new Date().toISOString().slice(0, 10);
    const predictedPath = `e:\\Qodstaks\\services\\forge-backend\\projects\\${timestamp}_${safeProjectName}__${safeStackName}`;
    setRetrofitPath(predictedPath);
    addForgeLog(`Live project path predicted: ${predictedPath}`, 'info');

    try {
      await new Promise(r => setTimeout(r, 600));
      setForgeProgress(15);
      addForgeLog(`Establishing secure uplink to Gateway...`, 'info');

      await new Promise(r => setTimeout(r, 800));
      setForgeProgress(25);
      addForgeLog(`Stack selected: ${config.targetEngine} (${config.isComplex ? 'PENTAGON' : 'SIMPLE'})`, 'info');

      await new Promise(r => setTimeout(r, 800));
      setForgeProgress(35);
      addForgeLog(`Analyzing directive: "${forgePrompt.substring(0, 30)}..."`, 'info');
      addForgeLog(`Stage 1 scoping auto-generated by Forge.`, 'success');

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: forgePrompt,
          projectName: config.projectName,
          targetEngine: config.targetEngine,
          isComplex: config.isComplex,
          requiredFeatures: confirmedFeatures,
          inspirationPath: inspirationSource?.path || null,
          inspirationFilters: inspirationSource?.filters || null
        })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Generation failed' }));
        throw new Error(err.error || 'Generation failed');
      }

      const result: ConversionResult = await response.json();
      setForgeProgress(prev => Math.max(prev, 92)); // never go backwards from SSE-set values
      addForgeLog('Artifacts generated successfully on disk.', 'success');
      addForgeLog(`Deeply forged at: ${result.projectPath}`, 'success');

      // Extraction du chemin live si présent (redondant mais sécurité)
      if (result.projectPath) {
        setRetrofitPath(result.projectPath);
      }

      // AUTOMATION: Direct transition to Tiger/Retrofit
      await handleForgeCompleted(result);
    } catch (err) {
      setForgeProgress(0);
      addForgeLog(`PROTOCOL ERROR: ${err instanceof Error ? err.message : 'Unknown failure'}`, 'error');
      setForgeStage('input');
    }
  };

  // Déclenché par TigerChat ou RetroView quand l'utilisateur clique "Start Build Protocol"
  const handleStartBuild = async (path: string) => {
    if (!path) return;

    // Prédire le chemin de destination final (staks-build) avec nom + stack
    const safeName = (config.projectName || 'project').toLowerCase().replace(/[^a-z0-9]/gi, '_');
    const safeStackName = (config.targetEngine || 'stack').toLowerCase().replace(/[^a-z0-9]/gi, '_');
    const expectedTargetPath = `e:\\Qodstaks\\staks-build\\${safeName}__${safeStackName}`;

    // Pendant build, Retrofit suit le projet final en cours de création
    setRetrofitPath(expectedTargetPath);

    setIsBuildingLive(true);
    // On bascule sur Retrofit pour voir le résultat en direct
    setActiveTab('retrofit');

    addForgeLog(`⚡ PHASE 2 : DÉMARRAGE DU BUILD PROTOCOL ⚡`, 'info');
    addForgeLog(`Tiger is reading blueprints at: ${path}`, 'info');
    addForgeLog(`Forging target: ${expectedTargetPath}`, 'info');
    setForgeProgress(80);
    console.log(`[DEBUG_FRONT] Sending /api/build request for: ${path}`);

    try {
      const response = await fetch('/api/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectPath: path,
          projectName: config.projectName || 'project',
          targetEngine: config.targetEngine || 'stack',
          prompt: `Build project: ${config.projectName}. Follow PENTAGON MODEL strictly.`
        })
      });

      console.log(`[DEBUG_FRONT] /api/build response status: ${response.status}`);
      const data = await response.json();
      console.log(`[DEBUG_FRONT] /api/build response data:`, data);

      if (data.success) {
        setForgeProgress(100);
        addForgeLog(`[TIGER BUILD] Deployment successful! ${data.count} files created.`, 'success');
        addForgeLog(`The project is now alive in your workspace.`, 'success');

        // On conserve le focus Retrofit sur le projet final construit
        setRetrofitPath(expectedTargetPath);

        console.log(`[BUILD] Success: ${data.count} files created. Target: ${data.projectPath}`);

        // Timer to reset progress after success
        setTimeout(() => setForgeProgress(0), 5000);
      } else {
        setForgeProgress(0);
        addForgeLog(`[BUILD ERROR] ${data.error}`, 'error');
        console.error(`[BUILD] Error: ${data.error}`);

        // TIGER V3: Diagnostic automatique
        window.dispatchEvent(new CustomEvent('tiger-diagnose-error', {
          detail: { error: data.error }
        }));
      }
    } catch (err) {
      setForgeProgress(0);
      addForgeLog(`[CONNECTION ERROR] Tiger build uplink failed.`, 'error');
      console.error(`[BUILD] Connection failure:`, err);
    } finally {
      // Désactiver le live sync après 1 minute (sécurité plus courte)
      setTimeout(() => setIsBuildingLive(false), 1 * 60 * 1000);
    }
  };

  const handleSpecsGenerated = async (zipBlob: Blob) => {
    const fileName = `${config.projectName.replace(/\s+/g, '_')}_scaffold.zip`;
    const generatedFile = new File([zipBlob], fileName, { type: "application/zip" });
    setFile(generatedFile);

    try {
      const conversionResult = await processConversion(generatedFile, [], config);
      setResult(conversionResult);
      setStep('tiger');
      setActiveTab('factory');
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
    setActiveTab('forge');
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

  const handleMenuBarAction = async (actionId: string) => {
    console.log(`Menu Action: ${actionId}`);
    const map: Record<string, string> = {
      'view-chat': 'toggle-chat',
      'view-explorer': 'toggle-sidebar',
      'view-logs': 'toggle-logs',
      'file-import': 'retro-import-project',
      'file-new-project': 'retro-new-project',
      'file-new': 'retro-create-file',
      'file-folder': 'retro-create-folder',
      'file-save': 'retro-save',
      'edit-undo': 'retro-undo',
      'edit-redo': 'retro-redo',
      'run-build': 'retro-run-build',
      'run-audit': 'retro-refresh',
      'help-reset': 'retro-reset'
    };

    const eventName = map[actionId];
    if (eventName) {
      window.dispatchEvent(new CustomEvent(eventName));
      if (activeTab !== 'retrofit' && eventName.startsWith('retro-')) {
        setActiveTab('retrofit');
      }
    }
  };

  const handleMissionComplete = (mission: any) => {
    setMissions(prev => [mission, ...prev]);
  };

  return (
    <div className="h-screen overflow-hidden bg-slate-950 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/5 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-500/5 rounded-full blur-[120px] animate-pulse" />
      </div>

      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50">
        <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/40">
                <Zap className="text-white" size={20} fill="currentColor" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tighter text-white">
                  QODSTAKS<span className="text-indigo-500">.</span>
                </h1>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">AI Forge</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-1 bg-slate-900/50 p-1 rounded-xl border border-slate-800/50">
              {(['dashboard', 'forge', 'factory', 'retrofit'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`
                    px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all
                    ${activeTab === tab
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'}
                  `}
                >
                  {tab}
                </button>
              ))}
              <button
                onClick={() => setShowSettings(true)}
                className="px-2 py-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-all flex items-center justify-center ml-1"
                title="Paramètres Système"
              >
                <Settings size={14} className={showSettings ? 'animate-spin' : ''} />
              </button>
            </nav>
          </div>

          <button className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 px-4 py-2 rounded-xl transition-all">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-slate-300 font-bold uppercase tracking-widest">Tiger Online</span>
          </button>
        </div>

        {/* Level 2 Menu Bar (IDE Style) */}
        <div className="bg-slate-900 border-b border-slate-800 px-4 h-9 flex items-center">
          <MenuBar onAction={handleMenuBarAction} activeTab={activeTab} />
        </div>
      </header>

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className={`w-full flex-1 flex flex-col min-h-0 ${activeTab === 'retrofit' ? 'max-w-none px-0 py-0' : 'max-w-7xl mx-auto px-6 py-12'}`}>

          {(activeTab !== 'retrofit' && activeTab !== 'forge') && (
            <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 shrink-0">
              <div className="space-y-1">
                <h2 className="text-4xl font-black text-white tracking-tight">
                  Industrial <span className="text-indigo-500">Pipeline</span>
                </h2>
                <p className="text-slate-400 text-sm max-w-lg">Transform high-level specifications into specialized skills and project scaffolds with technical integrity.</p>
              </div>

              <div className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 p-2 rounded-2xl">
                <div className="flex -space-x-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-10 h-10 rounded-xl border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-xs">🐯</div>
                  ))}
                </div>
                <div className="pr-4">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Multimodal Active</p>
                  <p className="text-xs text-indigo-400 font-black tracking-tight">3 Tiger Instances</p>
                </div>
              </div>
            </div>
          )}

          {/* Section 1: Dashboard */}
          {activeTab === 'dashboard' && (
            <MasterDashboard
              onNavigate={setActiveTab}
              onProjectSelect={(path) => {
                setRetrofitPath(path);
                setActiveTab('retrofit');
                // Optionnel: on peut aussi reconfigurer le nom du projet via le dossier
                setConfig(prev => ({ ...prev, projectName: path.split('\\').pop() || prev.projectName }));
              }}
              recentMissions={missions}
            />
          )}

          {/* Section 2: Forge Process */}
          {activeTab === 'forge' ? (
            <ForgeView
              onForgeCompleted={handleForgeCompleted}
              config={config}
              onConfigChange={setConfig}
              onLivePathDetected={setRetrofitPath}
              stage={forgeStage}
              logs={forgeLogs}
              prompt={forgePrompt}
              onPromptChange={setForgePrompt}
              onInitiateProtocol={handleInitiateProtocol}
              progress={forgeProgress}
              inspirationSource={inspirationSource}
              onInspirationChange={setInspirationSource}
            />
          ) : activeTab === 'retrofit' ? (
            <RetroView
              // we no longer provide a generic default path here; the view
              // should only scan once we know the real folder. when
              // retrofitPath is empty it will prompt the user instead of
              // walking the entire projects directory and spamming logs.
              initialPath={retrofitPath}
              onClose={() => setActiveTab('forge')}
              missions={missions}
              onMissionComplete={handleMissionComplete}
              autoRefreshEnabled={isBuildingLive}
              onStartBuild={handleStartBuild}
              projectName={config.projectName || "project"}
              result={result || undefined}
            />
          ) : null}

          {/* Section 4: Factory Upload */}
          {activeTab === 'factory' && step === 'upload' && (
            <section className="flex-1 flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-500">
              <UploadZone onFileSelect={handleFileSelect} />
            </section>
          )}

          {activeTab === 'factory' && (step === 'config' || step === 'processing') && (
            <section className="max-w-2xl mx-auto w-full space-y-8 animate-in slide-in-from-bottom-5 duration-500">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center">
                    <Box className="text-indigo-400" size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Configure Factory Parameters</h3>
                    <p className="text-xs text-slate-500 font-mono">{file?.name}</p>
                  </div>
                </div>
                <button onClick={handleClearFile} className="p-2 hover:bg-slate-900 rounded-lg text-slate-500 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
                <span className="text-indigo-500">1. Blueprint</span>
                <span className="text-slate-700">→</span>
                <span className={`${step === 'config' ? 'text-indigo-400' : 'text-slate-400'}`}>2. Config</span>
                <span className="text-slate-700">→</span>
                <span className={`${step === 'processing' ? 'text-indigo-400' : 'text-slate-400'}`}>3. Transform</span>
                <span className="text-slate-700">→</span>
                <span className={`${step === 'result' ? 'text-indigo-400' : 'text-slate-400'}`}>4. Ready</span>
                <span className="text-slate-700">→</span>
                <button
                  onClick={() => setStep('tiger')}
                  className={`transition-all hover:scale-105 ${step === 'tiger' ? 'text-orange-400 font-black' : 'text-slate-500 hover:text-orange-300'}`}
                >
                  5. Tiger AI
                </button>
              </div>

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

          {/* Section 5: Results & Tiger Chat */}
          {activeTab === 'factory' && step === 'result' && result && (
            <ResultView result={result} />
          )}

          {activeTab === 'factory' && step === 'tiger' && (
            <TigerChat
              result={result || undefined}
              projectName={config.projectName}
              onRestart={handleClearFile}
              onStartBuild={handleStartBuild}
            />
          )}

        </div>
      </main>

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />

      {(activeTab !== 'retrofit' && !(activeTab === 'factory' && step === 'tiger')) && (
        <FloatingTigerChat
          projectName={config.projectName || 'QODSTAKS'}
          projectPath={retrofitPath || result?.projectPath || ''}
        />
      )}
    </div>
  );
}

export default App;