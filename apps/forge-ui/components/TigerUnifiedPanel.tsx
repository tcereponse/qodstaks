import React, { useEffect, useRef, useState } from 'react';
import { Send, X, Sparkles, Maximize2, Minimize2, Eye, EyeOff, Paperclip, Plus, Terminal, Code, Settings, Mic, Layout, Search, Notebook as Journal } from 'lucide-react';
import { askTigerUnified } from '../services/tigerUnifiedService';
import { TigerCapabilitiesPanel, VoiceRecorder } from './TigerCapabilitiesPanel';
import { ApiKeyManager } from './ApiKeyManager';


interface AttachedFile {
  id: string;
  name: string;
  type: string;
  data: string; // Base64 for images/previews or raw text
  isImage: boolean;
}

interface UnifiedMessage {
  id: string;
  text: string;
  sender: 'tiger' | 'user';
  timestamp: string;
  attachments?: AttachedFile[];
  source?: 'whatsapp' | 'web' | 'mobile';
}

interface TigerUnifiedPanelProps {
  projectPath?: string;
  projectContext?: {
    rootPath?: string;
    selectedFile?: string;
    selectedLanguage?: string;
    selectedFileSnippet?: string;
    treePreview?: string[];
    loaded?: boolean;
  };
  title?: string;
  subtitle?: string;
  placeholder?: string;
  initialTigerMessage?: string;
  className?: string;
  onClose?: () => void;
  onUserPrompt?: (prompt: string) => Promise<{ handled?: boolean; reply?: string } | void> | { handled?: boolean; reply?: string } | void;
  onTigerReply?: (reply: string) => void;
}

export const TigerUnifiedPanel: React.FC<TigerUnifiedPanelProps> = ({
  projectPath = '',
  projectContext,
  title = 'Tiger IA',
  subtitle = 'Unified Agent Core',
  placeholder = 'Envoie une instruction à Tiger...',
  initialTigerMessage = 'Salut, je suis Tiger 🐯. Donne-moi tes instructions et je m’occupe du reste.',
  className = '',
  onClose,
  onUserPrompt,
  onTigerReply
}) => {
  const [messages, setMessages] = useState<UnifiedMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [workMode, setWorkMode] = useState<'dev' | 'architect' | 'plan'>('dev');
  const [model, setModel] = useState('DeepSeek-V3');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isSyncConnected, setIsSyncConnected] = useState(false);
  const [showKeyManager, setShowKeyManager] = useState(false);
  const [showCapabilities, setShowCapabilities] = useState(false);
  const [availablePrompts, setAvailablePrompts] = useState<{ id: string, name: string }[]>([]);
  const [selectedPromptName, setSelectedPromptName] = useState<string>('');

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'init',
          text: initialTigerMessage,
          sender: 'tiger',
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    }
  }, [initialTigerMessage, messages.length]);

  // Handle Plan Mode Auto-Trigger
  useEffect(() => {
    if (workMode === 'plan') {
      setInput("Tiger, affiche-moi le plan d'action (task.md) et le plan d'implémentation pour ce projet.");
    }
  }, [workMode]);

  useEffect(() => {
    if (scrollRef.current && !isCollapsed) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isCollapsed]);

  // UNIFIED SYNC: Connect to Gateway for real-time WhatsApp/Mobile sync
  useEffect(() => {
    let socket: any = null;
    let checkInterval: any = null;

    const connectSocket = () => {
      // @ts-ignore
      if (typeof window.io === 'undefined') {
        return false;
      }

      try {
        // @ts-ignore - Gateway port is 18789. Use 127.0.0.1 for more reliability on Windows
        socket = window.io('http://127.0.0.1:18789', {
          transports: ['websocket', 'polling'],
          timeout: 10000
        });

        console.log('🐯 [SYNC] Tentative de connexion Socket.io...');

        const decodeMessage = (payload: any) => {
          if (payload && payload._c && payload.data) {
            // @ts-ignore
            if (window.pako) {
              // @ts-ignore
              const decompressed = window.pako.inflate(payload.data, { to: 'string' });
              return JSON.parse(decompressed);
            }
          }
          return payload;
        };

        socket.on('connect', () => {
          console.log('🐯 [SYNC] Connecté à la Gateway !');
          setIsSyncConnected(true);
        });

        socket.on('disconnect', () => {
          setIsSyncConnected(false);
        });

        socket.on('connect_error', (err: any) => {
          console.warn('🐯 [SYNC] Erreur de connexion Socket.io:', err.message);
          setIsSyncConnected(false);
        });

        socket.on('chat:response', (payload: any) => {
          const msg = decodeMessage(payload);
          if (!msg || !msg.text) return;

          console.log('🐯 [SYNC] Message reçu via Socket:', msg.role, msg.source);

          setMessages(prev => {
            // Avoid duplicates
            const isDuplicate = prev.some(m =>
              m.text === msg.text &&
              Math.abs(new Date(m.timestamp).getTime() - new Date(msg.timestamp || Date.now()).getTime()) < 3000
            );
            if (isDuplicate && msg.source !== 'whatsapp') return prev;

            return [
              ...prev,
              {
                id: msg.id || Date.now().toString(),
                text: msg.text,
                sender: msg.role === 'user' ? 'user' : 'tiger',
                timestamp: new Date(msg.timestamp || Date.now()).toLocaleTimeString(),
                source: msg.source || 'web'
              }
            ];
          });
        });

        return true;
      } catch (err) {
        console.error('🐯 [SYNC] Échec initialisation Socket.io:', err);
        return false;
      }
    };

    // Tentative immédiate
    if (!connectSocket()) {
      // Si échoué (souvent car CDN pas encore chargé), on réessaye toutes les secondes
      checkInterval = setInterval(() => {
        if (connectSocket()) {
          clearInterval(checkInterval);
        }
      }, 2000);
    }

    return () => {
      if (checkInterval) clearInterval(checkInterval);
      if (socket) socket.disconnect();
    };
  }, []);

  // COGNITIVE V3: Listen for system-triggered diagnoses
  useEffect(() => {
    const handleSystemDiagnosis = async (e: any) => {
      const { error, context, promptOverride } = e.detail || {};
      if (!error && !promptOverride) return;

      const prompt = promptOverride || `Tiger, j'ai rencontré l'erreur suivante : "${error}". Peux-tu analyser et proposer une solution ?`;

      // Inject dummy user message to trigger logic
      setInput(prompt);
      // Wait a bit and trigger send
      setTimeout(() => {
        const btn = document.getElementById('tiger-send-btn');
        if (btn) btn.click();
      }, 500);
    };

    window.addEventListener('tiger-diagnose-error', handleSystemDiagnosis);
    return () => window.removeEventListener('tiger-diagnose-error', handleSystemDiagnosis);
  }, []);

  // Fetch Available SOP Prompts
  useEffect(() => {
    const fetchPrompts = async () => {
      try {
        const res = await fetch('/api/system/prompts');
        const data = await res.json();
        if (data.prompts) setAvailablePrompts(data.prompts);
      } catch (err) {
        console.warn('🐯 [PANEL] Failed to fetch SOP prompts:', err);
      }
    };
    fetchPrompts();
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;
    const prompt = input;

    const userMsg: UnifiedMessage = {
      id: Date.now().toString(),
      text: prompt,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString(),
      attachments: attachedFiles.length ? [...attachedFiles] : undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setAttachedFiles([]); // Clear after send
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setIsTyping(true);

    try {
      let actionReply: string | null = null;
      if (onUserPrompt) {
        const actionResult = await onUserPrompt(prompt);
        if (actionResult && typeof actionResult === 'object' && actionResult.handled) {
          actionReply = String(actionResult.reply || 'Action exécutée dans Retrofit Explorer.');
        }
      }

      if (actionReply) {
        if (onTigerReply) onTigerReply(actionReply);
        setMessages(prev => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            text: actionReply,
            sender: 'tiger',
            timestamp: new Date().toLocaleTimeString()
          }
        ]);
        return;
      }

      const reply = await askTigerUnified({
        message: prompt,
        projectPath,
        projectContext: {
          ...projectContext,
          workMode, // Passing work mode to backend
          model, // Passing selected model to backend
          systemPromptName: selectedPromptName, // Passing optional SOP prompt
          attachments: userMsg.attachments // Sending files to backend
        }
      });

      if (onTigerReply) onTigerReply(reply);

      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: reply,
          sender: 'tiger',
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: 'Le noyau Tiger est indisponible temporairement. Réessaie dans quelques secondes. 🐯',
          sender: 'tiger',
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      const isImage = file.type.startsWith('image/');

      reader.onload = (event) => {
        const result = event.target?.result as string;
        const newFile: AttachedFile = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type,
          data: result,
          isImage
        };
        setAttachedFiles(prev => [...prev, newFile]);
      };

      if (isImage) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    });
    // Clear input so same file can be selected again
    e.target.value = '';
  };

  const removeFile = (id: string) => {
    setAttachedFiles(prev => prev.filter(f => f.id !== id));
  };

  return (
    <div className={`bg-slate-950/95 backdrop-blur-2xl border border-slate-800 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden ${className}`}>
      <div className="bg-slate-900/50 p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-orange-600/20 flex items-center justify-center border border-orange-500/30 text-lg">🐯</div>
          <div>
            <h3 className="text-white font-black text-xs uppercase tracking-widest flex items-center gap-2">
              {title} <Sparkles size={12} className="text-indigo-400" />
            </h3>
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] text-emerald-500/80 font-bold uppercase tracking-wider">{subtitle}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 hover:bg-slate-800 rounded-xl text-slate-500 transition-colors"
            title={isCollapsed ? "Afficher l'historique" : "Masquer l'historique (Focus Editeur)"}
          >
            {isCollapsed ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
          {onClose && (
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-xl text-slate-500 transition-colors">
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* 🐯 Tiger Capabilities Strip */}
      {showCapabilities && (
        <div className="px-4 py-2.5 bg-slate-900/80 border-b border-slate-800/50 animate-in slide-in-from-top duration-300">
          <TigerCapabilitiesPanel
            projectPath={projectPath}
            onMessageSend={(text) => {
              setInput(text);
              setTimeout(() => {
                const btn = document.getElementById('tiger-send-btn');
                if (btn) btn.click();
              }, 100);
            }}
          />
        </div>
      )}

      <div
        ref={scrollRef}
        className={`flex-1 overflow-y-auto p-4 space-y-4 left-scrollbar transition-all duration-300 min-h-0 ${isCollapsed ? 'max-h-0 py-0 opacity-0' : 'opacity-100'}`}
        style={{ direction: 'rtl' }}
      >
        <div style={{ direction: 'ltr' }} className="space-y-4">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] ${msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-none' : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-2xl rounded-tl-none'} p-3 text-xs leading-relaxed shadow-lg`}>
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2 pb-2 border-b border-white/10">
                    {msg.attachments.map(file => (
                      <div key={file.id} className="bg-black/20 rounded-lg overflow-hidden border border-white/10 p-1 flex items-center gap-2">
                        {file.isImage ? (
                          <img src={file.data} alt={file.name} className="w-10 h-10 object-cover rounded" />
                        ) : (
                          <Layout size={16} className="text-indigo-300" />
                        )}
                        <span className="text-[9px] truncate max-w-[80px]">{file.name}</span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="whitespace-pre-wrap">{msg.text}</p>
                <div className={`flex items-center justify-between mt-2 opacity-40 ${msg.sender === 'user' ? 'text-white' : 'text-slate-400'}`}>
                  <div className="text-[9px] font-mono">{msg.timestamp}</div>
                  {msg.source === 'whatsapp' && (
                    <div className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-widest text-emerald-400">
                      <div className="w-1 h-1 rounded-full bg-emerald-500" /> WhatsApp
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl rounded-tl-none flex gap-1">
                <div className="w-1 h-1 bg-slate-600 rounded-full animate-bounce" />
                <div className="w-1 h-1 bg-slate-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1 h-1 bg-slate-600 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ATTACHMENT PREVIEW ZONE */}
      {attachedFiles.length > 0 && (
        <div className="px-4 py-2 bg-slate-900/80 border-t border-slate-800 flex flex-wrap gap-2">
          {attachedFiles.map(file => (
            <div key={file.id} className="relative group/file bg-slate-800 border border-slate-700 rounded-xl p-1.5 flex items-center gap-2 pr-8">
              {file.isImage ? (
                <img src={file.data} alt={file.name} className="w-8 h-8 object-cover rounded-md" />
              ) : (
                <div className="w-8 h-8 bg-indigo-500/10 rounded-md flex items-center justify-center">
                  <Journal size={14} className="text-indigo-400" />
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] text-slate-200 font-medium truncate max-w-[100px]">{file.name}</span>
                <span className="text-[8px] text-slate-500 uppercase tracking-tighter">{file.type.split('/')[1] || 'DOC'}</span>
              </div>
              <button
                onClick={() => removeFile(file.id)}
                className="absolute right-1 top-1 p-1 hover:bg-red-500/20 rounded-md text-red-400 opacity-0 group-hover/file:opacity-100 transition-all scale-75"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ELITE CONSOLE INPUT AREA */}
      <div className="p-4 bg-slate-900/60 border-t border-slate-800/50">
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden focus-within:border-indigo-500/50 transition-all shadow-2xl">

          {/* Top Bar: Tabs & Attach */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-900/50 bg-slate-900/30">
            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                multiple
                accept="image/*,.pdf,.md,.txt,.json,.yaml,.yml,.csv,.log"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
                title="Joindre un document (Image, PDF, Logs...)"
              >
                <Paperclip size={14} />
              </button>
              <div className="h-4 w-[1px] bg-slate-800 mx-1" />
              <div className="flex items-center gap-2">
                <span className={`text-[9px] font-black uppercase tracking-tighter transition-all ${isSyncConnected ? 'text-emerald-500' : 'text-slate-600'}`}>
                  {isSyncConnected ? 'Sync Live' : 'Sync Off'}
                </span>
                <div className={`w-1.5 h-1.5 rounded-full ${isSyncConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-700'}`} />
              </div>

              <div className="flex items-center gap-2 bg-slate-900/50 p-1 rounded-lg border border-slate-700/50">
                <Plus size={12} className="text-slate-500" />
                <Layout size={12} className="text-slate-400" />
                <span className="text-[10px] text-slate-300 font-medium">Untitled-1</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full border-2 border-slate-800 border-t-indigo-500 animate-spin opacity-40" />
            </div>
          </div>

          {/* Textarea Area */}
          <div className="relative group">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = (e.target.scrollHeight) + 'px';
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Décris ce que tu veux construire..."
              className="w-full bg-transparent pl-4 pr-4 py-4 text-xs text-white placeholder:text-slate-600 outline-none resize-none min-h-[60px] max-h-[200px] leading-relaxed"
            />
          </div>

          {/* Bottom Toolbar: Modes & Model & Send */}
          <div className="flex items-center justify-between px-3 py-2 bg-slate-900/40 border-t border-slate-900/30">
            <div className="flex items-center gap-1">
              {/* Work Mode Selectors */}
              <button
                onClick={() => setWorkMode('dev')}
                className={`p-2 rounded-xl transition-all ${workMode === 'dev' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
                title="Mode Dev (Écriture)"
              >
                <Terminal size={16} />
              </button>
              <button
                onClick={() => setWorkMode('architect')}
                className={`p-2 rounded-xl transition-all ${workMode === 'architect' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
                title="Mode Architecte (Réflexion)"
              >
                <Code size={16} />
              </button>
              <button
                onClick={() => setWorkMode('plan')}
                className={`p-2 rounded-xl transition-all ${workMode === 'plan' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
                title="Mode Plan (Stratégie)"
              >
                <Journal size={16} />
              </button>

              <div className="h-5 w-[1px] bg-slate-800 mx-2" />

              {/* Model Selector */}
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="bg-transparent text-[10px] text-slate-300 font-bold uppercase tracking-wider outline-none cursor-pointer hover:text-white transition-colors border-none p-0"
              >
                <option value="DeepSeek-V3" className="bg-slate-900 text-white">DeepSeek-V3</option>
                <option value="GPT-4o" className="bg-slate-900 text-white">GPT-4o</option>
                <option value="O1-Mini" className="bg-slate-900 text-white">O1-Mini</option>
                <option value="Claude-3.5" className="bg-slate-900 text-white">Claude-3.5</option>
              </select>

              <div className="h-5 w-[1px] bg-slate-800 mx-2" />

              {/* SOP Prompt Selector */}
              <select
                value={selectedPromptName}
                onChange={(e) => setSelectedPromptName(e.target.value)}
                className="bg-transparent text-[10px] text-orange-400 font-bold uppercase tracking-wider outline-none cursor-pointer hover:text-orange-300 transition-colors border-none p-0 max-w-[120px]"
              >
                <option value="" className="bg-slate-900 text-slate-500">System: Default</option>
                {availablePrompts.map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <VoiceRecorder onTranscription={(text) => {
                setInput(text);
                // Auto-trigger send is handled inside handleSend usually, 
                // but here we can just update input and let user click or auto-send.
              }} />

              <button
                onClick={() => setShowKeyManager(true)}
                className="p-2 hover:bg-slate-800 rounded-xl text-slate-500 hover:text-amber-400 transition-colors"
                title="Gestionnaire de clés API"
              >
                <Settings size={16} />
              </button>
              <button
                onClick={() => setShowCapabilities(c => !c)}
                className={`p-2 rounded-xl transition-all flex items-center gap-2 ${showCapabilities ? 'bg-orange-600/20 text-orange-400 border border-orange-500/30' : 'bg-slate-800/40 text-slate-500 hover:text-orange-400 hover:bg-orange-600/10'}`}
                title="Capacités Tiger (YT, URL, App...)"
              >
                <Layout size={16} />
                {!showCapabilities && <span className="text-[10px] font-bold uppercase tracking-tighter">Outils</span>}
              </button>

              <button
                id="tiger-send-btn"
                onClick={handleSend}
                disabled={!input.trim()}
                className={`ml-2 p-2 rounded-xl transition-all flex items-center gap-2 px-3 ${input.trim() ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40 hover:scale-105 active:scale-95' : 'bg-slate-800 text-slate-600 opacity-50'}`}
              >
                <Send size={14} />
                <span className="text-[10px] font-black uppercase">Send</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 🔑 API Key Manager Modal */}
      <ApiKeyManager isOpen={showKeyManager} onClose={() => setShowKeyManager(false)} />
    </div>

  );
};
