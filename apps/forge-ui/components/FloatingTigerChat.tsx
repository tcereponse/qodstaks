import React, { useState } from 'react';
import { X } from 'lucide-react';
import { TigerUnifiedPanel } from './TigerUnifiedPanel';

interface FloatingTigerChatProps {
    projectName?: string;
    projectPath?: string;
}

export const FloatingTigerChat: React.FC<FloatingTigerChatProps> = ({ projectName = "QODSTAKS", projectPath = "" }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end gap-4 pointer-events-none">

            {/* Chat Window */}
            {isOpen && (
                <TigerUnifiedPanel
                    projectPath={projectPath}
                    title="Tiger IA"
                    subtitle="Cross-Service Active"
                    initialTigerMessage={`Salut ! Je suis Tiger 🐯. Je suis connecté sur tous les services de ${projectName}. Comment puis-je t'aider aujourd'hui ?`}
                    placeholder="Instructions cross-services..."
                    className="w-[380px] h-[520px] animate-in zoom-in-95 slide-in-from-bottom-10 duration-300 pointer-events-auto"
                    onClose={() => setIsOpen(false)}
                />
            )}

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-16 h-16 rounded-3xl flex items-center justify-center shadow-2xl transition-all active:scale-95 pointer-events-auto
                    ${isOpen ? 'bg-slate-800 rotate-90 text-slate-400' : 'bg-orange-600 text-white hover:bg-orange-500 hover:shadow-orange-500/30'}
                `}
            >
                {isOpen ? <X size={28} /> : <div className="text-3xl">🐯</div>}
            </button>
        </div>
    );
};
