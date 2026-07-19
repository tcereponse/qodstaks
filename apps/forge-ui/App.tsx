import React, { useState, useEffect, useRef } from 'react';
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
import { UiUxWorkspace } from './uiux/UiUxWorkspace';
import { AutonomyModal } from './uiux/AutonomyModal';
import { Wand2, Box, Zap, ArrowRight, Loader2, Database, Layout, X, Settings, Dna } from 'lucide-react';

function App() {
  // State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'forge' | 'factory' | 'retrofit' | 'uiux'>('dashboard');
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
  const [isAutonomyOpen, setIsAutonomyOpen] = useState(false);

  // States for persistent Forge process
  const [forgeStage, setForgeStage] = useState<'input' | 'proton' | 'ready' | 'factory' | 'complete'>('input');
  const [forgeLogs, setForgeLogs] = useState<LogEntry[]>([]);
  const logQueueRef = useRef<LogEntry[]>([]);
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

    // Stage 1 (Forge)
    if (value.includes('initiating project')) setForgeProgress(prev => Math.max(prev, 15));
    if (value.includes('[wave 1a]')) setForgeProgress(prev => Math.max(prev, 25));
    if (value.includes('generating blueprint')) setForgeProgress(prev => Math.max(prev, 35));
    if (value.includes('blueprint generated')) setForgeProgress(prev => Math.max(prev, 45));
    if (value.includes('[wave 1b]')) setForgeProgress(prev => Math.max(prev, 50));
    if (value.includes('documentation & planning')) setForgeProgress(prev => Math.max(prev, 58));
    if (value.includes('[wave 2]')) setForgeProgress(prev => Math.max(prev, 65));
    if (value.includes('documentation complete')) setForgeProgress(prev => Math.max(prev, 75));
    if (value.includes('alpha-skills')) setForgeProgress(prev => Math.max(prev, 82));
    if (value.includes('[wave 3]')) setForgeProgress(prev => Math.max(prev, 88));
    if (value.includes('adding scaffold structure')) setForgeProgress(prev => Math.max(prev, 94));
    if (value.includes('project forged successfully')) setForgeProgress(prev => Math.max(prev, 100));

    // Stage 2 (Build Engine)
    if (value.includes('démarrage du build protocol')) setForgeProgress(prev => Math.max(prev, 5));
    if (value.includes('starting sequential construction')) setForgeProgress(prev => Math.max(prev, 15));
    if (value.includes('found') && value.includes('phases')) setForgeProgress(prev => Math.max(prev, 25));
    if (value.includes('🏗️ [phase')) {
      const match = text.match(/phase (\d+)/i);
      if (match) {
        const phaseNum = parseInt(match[1]);
        setForgeProgress(prev => Math.max(prev, Math.min(25 + (phaseNum * 15), 95)));
      }
    }
    if (value.includes('deployment successful')) setForgeProgress(100);
  };

  // Handlers
  const addForgeLog = (text: string, type: LogEntry['type'] = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    logQueueRef.current.push({ text, type, timestamp });
  };

  // Process log queue every 100ms to avoid UI freeze during massive bursts
  useEffect(() => {
    const interval = setInterval(() => {
      if (logQueueRef.current.length > 0) {
        const batch = [...logQueueRef.current];
        logQueueRef.current = [];
        setForgeLogs(prev => [...prev, ...batch]);
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (forgeStage !== 'proton' && !isBuildingLive) return;

    const es = new EventSource('/api/build/events');
    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data || '{}');
        const text = String(data.text || '').trim();
        if (!text) return;

        const isForgeEvent = /(\[FORGE|\[NUCLEAR|\[WAVE|\[SKILLS|\[SCAFFOLD|\[TIGER|Generating|Blueprint|Documentation|Alpha-Skills|Project forged successfully|Build termin|SEQUENTIAL CONSTRUCTION|INITIATING PROJECT|Forge execution failure|⚠️|❌|✅|🏁)/i.test(text);
        if (!isForgeEvent) return;

        addForgeLog(text, classifyLogType(text));
        updateForgeProgressFromLog(text);

        // Detect completion from log stream for async robustness
        // 1. Phase 1 Completion (Normal Flow)
        if (text.includes('Project forged successfully at:')) {
          const match = text.match(/at:\s*(.*)/i);
          const path = match ? match[1].trim() : '';
          if (path) {
            console.log(`[FORGE - UI] Phase 1 Completion detected: ${path}`);
            // If the user requested an atomic flow, we just update the path but keep waiting
            setRetrofitPath(path);

            // Only finalize if we know it's a non-atomic call. Actually, if we see "Atomic chain reactor started" we know it's atomic.
            // But to be simple: we don't force complete here if we are waiting for Phase 2.
            // A quick hack: if 'isBuildingLive' is true or the user initiated atomic, we wait.
            // The cleanest way is to wait for the final Tiger build log if atomic is active.
            if (!forgeLogs.some(l => l.text.includes('ATOMIC DIRECT-TO-BUILD FLOW'))) {
              setForgeStage('complete');
              setForgeProgress(100);
              setActiveTab('retrofit');
            } else {
              addForgeLog('✅ Phase 1 Specs OK. Passage à la Phase 2 (Construction UBP).', 'success');
            }
          }
        }

        // 2. Phase 2 Completion (Atomic Flow)
        if (text.includes('Build terminé avec succès') || text.includes('SEQUENTIAL CONSTRUCTION COMPLETE:')) {
          console.log(`[FORGE - UI] Phase 2 Atomic Completion detected`);
          setForgeStage('complete');
          setForgeProgress(100);
          setActiveTab('retrofit');
        }
      } catch {
      }
    };

    es.onerror = (e) => {
      console.warn('[FORGE-UI] SSE Error, attempting reconnect...', e);
      addForgeLog('⚠️ Connexion au flux de logs instable. Reconnexion...', 'warning');
    };

    return () => es.close();
  }, [forgeStage, isBuildingLive]);

  const handleForgeCompleted = async (result: ConversionResult) => {
    if (!result) return;
    setResult(result);
    if (result.projectPath) {
      setRetrofitPath(result.projectPath);
    }
    setForgeStage('complete');
    setForgeProgress(100);

    // AUTOMATION: Launch construction immediately if path is available
    if (result.projectPath) {
      addForgeLog(`[NUCLEAR CHAIN] Blueprints ready.`, 'success');
      setActiveTab('retrofit');
    }
  };

  useEffect(() => {
    const handleUiUxTransfer = (e: Event) => {
      const customEvent = e as CustomEvent;
      const { promptText, projectName, targetEngine } = customEvent.detail;

      // Mettre à jour la configuration de la Forge
      setConfig(prev => ({ ...prev, projectName, targetEngine }));

      // Insérer le prompt magique UI/UX
      setForgePrompt(promptText);

      // Rediriger vers l'onglet forge, directement sur l'écran des "Nuclear Directives"
      setActiveTab('forge');
      setForgeStage('input');
    };

    window.addEventListener('qodstaks-uiux-transfer', handleUiUxTransfer);
    return () => window.removeEventListener('qodstaks-uiux-transfer', handleUiUxTransfer);
  }, []);

  const handleInitiateProtocol = async (confirmedFeatures: string[] = []) => {
    if (!forgePrompt.trim() || !config.projectName.trim()) return;

    // Clear previous build context
    setRetrofitPath("");
    setForgeStage('proton'); // Launching reactor
    setForgeLogs([]);
    setForgeProgress(5);
    setActiveTab('forge'); // Stay in forge to see the beginning of the process

    addForgeLog(`Initiating Nuclear Protocol for project: ${config.projectName} `, 'info');

    try {
      // 1. Prediction of path for logs
      const safeProjectName = (config.projectName || 'project').replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const safeStackName = (config.targetEngine || 'stack').replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const timestamp = new Date().toISOString().slice(0, 10);
      const predictedPath = `e: \\Qodstaks\\services\\forge - backend\\projects\\${timestamp}_${safeProjectName}__${safeStackName} `;

      addForgeLog(`Target path: ${predictedPath} `, 'info');

      // 2. Call the new ASYNC API (v1/forge/generate) which is non-blocking
      // Falls back to legacy if needed, but we prefer the non-blocking one.
      const response = await fetch('/api/forge/generate', {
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
        // Fallback to legacy if /api/forge/generate is not found or fails
        console.warn('[FORGE-UI] New API failed or not found, falling back to legacy /api/generate...');
        const legacyResponse = await fetch('/api/generate', {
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

        if (!legacyResponse.ok) {
          const err = await legacyResponse.json().catch(() => ({ error: 'Generation failed (Legacy)' }));
          throw new Error(err.error || 'Generation failed');
        }

        const result: ConversionResult = await legacyResponse.json();
        await handleForgeCompleted(result);
        return;
      }

      const launchResult = await response.json();
      if (launchResult.success) {
        addForgeLog('Nuclear reactor started successfully (Async Mode). Monitoring logs...', 'success');
        // We don't call handleForgeCompleted here because we'll detect completion via SSE logs.
      } else {
        throw new Error(launchResult.error || 'Unknown launch error');
      }

    } catch (err) {
      setForgeProgress(0);
      addForgeLog(`PROTOCOL ERROR: ${err instanceof Error ? err.message : 'Unknown failure'} `, 'error');
      setForgeStage('input');
    }
  };

  const handleInitiateAtomicProtocol = async (confirmedFeatures: string[] = []) => {
    if (!forgePrompt.trim() || !config.projectName.trim()) return;

    setRetrofitPath("");
    setForgeStage('proton');
    setForgeLogs([]);
    setForgeProgress(5);
    setActiveTab('forge');

    addForgeLog(`🚀 INITIATING ATOMIC DIRECT - TO - BUILD FLOW: ${config.projectName} `, 'success');
    addForgeLog(`The engine will chain Specs generation and Tiger UBP Build automatically.`, 'info');

    try {
      const response = await fetch('/api/forge/generate-atomic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: forgePrompt,
          projectName: config.projectName,
          targetEngine: config.targetEngine,
          requiredFeatures: confirmedFeatures,
          inspirationPath: inspirationSource?.path || null,
          inspirationFilters: inspirationSource?.filters || null
        })
      });

      if (!response.ok) {
        throw new Error('Atomic flow failed to initiate');
      }

      const launchResult = await response.json();
      if (launchResult.success) {
        addForgeLog('Atomic chain reactor started. Sequential construction is in motion.', 'success');
      } else {
        throw new Error(launchResult.error || 'Unknown atomic launch error');
      }
    } catch (err) {
      setForgeProgress(0);
      addForgeLog(`ATOMIC PROTOCOL ERROR: ${err instanceof Error ? err.message : 'Unknown failure'} `, 'error');
      setForgeStage('input');
    }
  };

  // Déclenché par TigerChat ou RetroView quand l'utilisateur clique "Start Build Protocol"
  const handleStartBuild = async (path: string, selectedModules?: string[]) => {
    if (!path) return;

    // DÉDUCTION DU CHEMIN DE DESTINATION (staks-build)
    // On utilise simplement le nom du dossier source (basename) pour garder la cohérence exacte
    const projectSlug = path.split(/[\\/]/).pop() || 'project';
    const derivedName = config.projectName || projectSlug;
    const expectedTargetPath = `e: \\Qodstaks\\staks - build\\${projectSlug} `;

    // Pendant build, Retrofit suit le projet final en cours de création
    setRetrofitPath(expectedTargetPath);

    setIsBuildingLive(true);
    // On bascule sur Retrofit pour voir le résultat en direct
    setActiveTab('retrofit');

    addForgeLog(`⚡ PHASE 2 : DÉMARRAGE DU BUILD PROTOCOL ⚡`, 'info');
    addForgeLog(`Tiger is reading blueprints at: ${path} `, 'info');
    addForgeLog(`Forging target: ${expectedTargetPath} `, 'info');
    setForgeProgress(5);
    console.log(`[DEBUG_FRONT] Sending / api / build request for: ${path} `);

    try {
      const response = await fetch('/api/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectPath: path,
          projectName: derivedName,
          targetEngine: config.targetEngine || 'stack',
          prompt: `Build project: ${derivedName}. Follow PENTAGON MODEL strictly.`,
          selectedModules
        })
      });

      console.log(`[DEBUG_FRONT] / api / build response status: ${response.status} `);
      const data = await response.json();
      console.log(`[DEBUG_FRONT] / api / build response data: `, data);

      if (data.success) {
        setForgeProgress(100);
        addForgeLog(`[TIGER BUILD] Deployment successful! ${data.count} files created.`, 'success');
        addForgeLog(`The project is now alive in your workspace.`, 'success');

        // On conserve le focus Retrofit sur le projet final construit
        setRetrofitPath(expectedTargetPath);

        console.log(`[BUILD] Success: ${data.count} files created.Target: ${data.projectPath} `);

        // Timer to reset progress after success
        setTimeout(() => setForgeProgress(0), 5000);
      } else {
        setForgeProgress(0);
        addForgeLog(`[BUILD ERROR] ${data.error} `, 'error');
        console.error(`[BUILD] Error: ${data.error} `);

        // TIGER V3: Diagnostic automatique
        window.dispatchEvent(new CustomEvent('tiger-diagnose-error', {
          detail: { error: data.error }
        }));
      }
    } catch (err) {
      setForgeProgress(0);
      addForgeLog(`[CONNECTION ERROR] Tiger build uplink failed.`, 'error');
      console.error(`[BUILD] Connection failure: `, err);
    } finally {
      // Désactiver le live sync après 1 minute (sécurité plus courte)
      setTimeout(() => setIsBuildingLive(false), 1 * 60 * 1000);
    }
  };

  const handleSpecsGenerated = async (zipBlob: Blob) => {
    const fileName = `${config.projectName.replace(/\s+/g, '_')} _scaffold.zip`;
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
    console.log(`Menu Action: ${actionId} `);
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

      <header className="shrink-0">
        <div className="bg-slate-950 border-b border-slate-900 px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/40">
                <Dna className="text-white" size={24} />
              </div>
              <h1 className="text-2xl font-black text-white tracking-widest uppercase italic">EditQuest <span className="text-indigo-500">AI Forge</span></h1>
            </div>

            <nav className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px - 4 py - 2 rounded - lg text - xs font - black uppercase tracking - widest transition - all ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'} `}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('forge')}
                className={`px - 4 py - 2 rounded - lg text - xs font - black uppercase tracking - widest transition - all ${activeTab === 'forge' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'} `}
              >
                The Forge
              </button>
              <button
                onClick={() => setActiveTab('retrofit')}
                className={`px - 4 py - 2 rounded - lg text - xs font - black uppercase tracking - widest transition - all ${activeTab === 'retrofit' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'} `}
              >
                Retrofit IDE
              </button>
              <button
                onClick={() => setActiveTab('uiux')}
                className={`px - 4 py - 2 rounded - lg text - xs font - black uppercase tracking - widest transition - all ${activeTab === 'uiux' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'} `}
              >
                Canvas UI/UX
              </button>
              <div className="w-px h-4 bg-slate-800 mx-2" />
              {/* ─── Bouton Scanner / Phase 3 ─── */}
              <button
                onClick={() => setIsAutonomyOpen(true)}
                title="Zero-Touch Launch : Industrialise et lance un projet existant"
                className="px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center gap-1.5 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="2" /><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14" />
                </svg>
                Phase 3
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className={`p - 2 rounded - lg transition - all ${showSettings ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'} `}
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

      <main className={`flex - 1 flex flex - col relative ${activeTab === 'forge' ? 'overflow-y-auto' : 'overflow-hidden'} `}>
        <div className={`w - full flex - 1 flex flex - col min - h - 0 ${['retrofit', 'uiux'].includes(activeTab) ? 'max-w-none px-0 py-0' : 'max-w-7xl mx-auto px-6 py-12'} `}>

          {(!['retrofit', 'forge', 'uiux'].includes(activeTab)) && (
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
              onInitiateAtomicProtocol={handleInitiateAtomicProtocol}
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
              externalLogs={forgeLogs}
              externalProgress={forgeProgress}
              onPathChange={setRetrofitPath}
            />
          ) : activeTab === 'uiux' ? (
            <UiUxWorkspace activeProjectPath={retrofitPath} />
          ) : null}

          {/* Section 4: Factory Upload */}
          {activeTab === 'factory' && step === 'upload' && (
            <section className="flex-1 flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-500">
              <UploadZone onFileSelect={handleFileSelect} selectedFile={file} onClear={handleClearFile} />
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
                <span className={`${step === 'config' ? 'text-indigo-400' : 'text-slate-400'} `}>2. Config</span>
                <span className="text-slate-700">→</span>
                <span className={`${step === 'processing' ? 'text-indigo-400' : 'text-slate-400'} `}>3. Transform</span>
                <span className="text-slate-700">→</span>
                <span className={`${(step as any) === 'result' ? 'text-indigo-400' : 'text-slate-400'} `}>4. Ready</span>
                <span className="text-slate-700">→</span>
                <button
                  onClick={() => setStep('tiger')}
                  className={`transition - all hover: scale - 105 ${(step as any) === 'tiger' ? 'text-orange-400 font-black' : 'text-slate-500 hover:text-orange-300'} `}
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
w - full py - 4 rounded - xl font - bold text - lg flex items - center justify - center gap - 3 transition - all
                  ${step === 'processing'
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/50 hover:shadow-indigo-900/70 hover:-translate-y-0.5'
                  }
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

      {/* ─── Autonomy Phase 3 Modal ─── */}
      <AutonomyModal
        isOpen={isAutonomyOpen}
        onClose={() => setIsAutonomyOpen(false)}
      />

      {(activeTab !== 'retrofit' && activeTab !== 'uiux' && !(activeTab === 'factory' && step === 'tiger')) && (
        <FloatingTigerChat
          projectName={config.projectName || 'QODSTAKS'}
          projectPath={retrofitPath || result?.projectPath || ''}
        />
      )}
    </div>
  );
}

export default App;