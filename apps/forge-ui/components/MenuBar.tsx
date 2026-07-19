import React, { useState, useRef, useEffect } from 'react';
import {
    File, Edit, MousePointer2, Eye, MoveRight, Play, Terminal as TerminalIcon, HelpCircle,
    Plus, Save, FolderOpen, Download, ShieldCheck,
    Wand2, Zap, Trash2, Maximize2, Monitor, Layout,
    Search, FileCode, CheckCircle2, AlertCircle, Settings
} from 'lucide-react';

interface MenuBarProps {
    onAction: (actionId: string) => void;
    activeTab: 'dashboard' | 'forge' | 'factory' | 'retrofit' | 'uiux';
}

interface MenuItem {
    id: string;
    label: string;
    icon?: React.ReactNode;
    shortcut?: string;
    isDivider?: boolean;
}

interface MenuGroup {
    id: string;
    label: string;
    items: MenuItem[];
}

export const MenuBar: React.FC<MenuBarProps> = ({ onAction, activeTab }) => {
    const [openMenu, setOpenMenu] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const menuGroups: MenuGroup[] = [
        {
            id: 'file',
            label: 'File',
            items: [
                { id: 'file-new-project', label: 'New Project', icon: <Plus size={14} />, shortcut: 'Ctrl+Shift+N' },
                { id: 'file-new', label: 'New File', icon: <Plus size={14} />, shortcut: 'Ctrl+N' },
                { id: 'file-folder', label: 'New Folder', icon: <Plus size={14} /> },
                { id: 'file-save', label: 'Save', icon: <Save size={14} />, shortcut: 'Ctrl+S' },
                { id: 'divider-1', label: '', isDivider: true },
                { id: 'file-import', label: 'Import Project Scan', icon: <FolderOpen size={14} /> },
                { id: 'file-export', label: 'Export Delta-Skills', icon: <Download size={14} /> },
                { id: 'file-snapshot', label: 'System Snapshot', icon: <ShieldCheck size={14} />, shortcut: 'Nuclear' },
            ]
        },
        {
            id: 'edit',
            label: 'Edit',
            items: [
                { id: 'edit-undo', label: 'Undo', shortcut: 'Ctrl+Z' },
                { id: 'edit-redo', label: 'Redo', shortcut: 'Ctrl+Y' },
                { id: 'divider-2', label: '', isDivider: true },
                { id: 'edit-refactor', label: 'Tiger Refactor', icon: <Wand2 size={14} className="text-orange-400" /> },
                { id: 'edit-fix', label: 'Fix with Tiger', icon: <Zap size={14} className="text-orange-400" /> },
                { id: 'edit-format', label: 'Format Document', icon: <Layout size={14} /> },
            ]
        },
        {
            id: 'selection',
            label: 'Selection',
            items: [
                { id: 'select-all', label: 'Select All', shortcut: 'Ctrl+A' },
                { id: 'divider-3', label: '', isDivider: true },
                { id: 'select-explain', label: 'Explain Selection', icon: <HelpCircle size={14} /> },
                { id: 'select-test', label: 'Generate Unit Test', icon: <CheckCircle2 size={14} /> },
                { id: 'select-scope', label: 'Define as Mission Scope', icon: <ShieldCheck size={14} className="text-indigo-400" /> },
            ]
        },
        {
            id: 'view',
            label: 'View',
            items: [
                { id: 'view-explorer', label: 'Toggle Sidebar', icon: <MousePointer2 size={14} />, shortcut: 'Ctrl+B' },
                { id: 'view-chat', label: 'Toggle Tiger Chat', icon: <MessageSquareIcon size={14} /> },
                { id: 'divider-4', label: '', isDivider: true },
                { id: 'view-logs', label: 'Open Operations Logs', icon: <TerminalIcon size={14} /> },
                { id: 'view-appearance', label: 'Appearance Settings', icon: <Settings size={14} /> },
            ]
        },
        {
            id: 'go',
            label: 'Go',
            items: [
                { id: 'go-file', label: 'Go to File', icon: <Search size={14} />, shortcut: 'Ctrl+P' },
                { id: 'go-skill', label: 'Go to Skill', icon: <FileCode size={14} /> },
                { id: 'divider-5', label: '', isDivider: true },
                { id: 'go-error', label: 'Next Mission Error', icon: <AlertCircle size={14} className="text-red-400" />, shortcut: 'F8' },
            ]
        },
        {
            id: 'run',
            label: 'Run',
            items: [
                { id: 'run-dev', label: 'Start Local Dev', icon: <Play size={14} className="text-emerald-400" />, shortcut: 'F5' },
                { id: 'run-build', label: 'Run Build Protocol', icon: <Maximize2 size={14} /> },
                { id: 'divider-6', label: '', isDivider: true },
                { id: 'run-execute', label: 'Execute Delta-Skill', icon: <Zap size={14} fill="currentColor" className="text-orange-500" /> },
                { id: 'run-audit', label: 'Verify Integrity', icon: <ShieldCheck size={14} className="text-indigo-400" /> },
            ]
        },
        {
            id: 'terminal',
            label: 'Terminal',
            items: [
                { id: 'term-new', label: 'New Terminal', icon: <TerminalIcon size={14} />, shortcut: 'Ctrl+`' },
                { id: 'term-toggle', label: 'Toggle Console' },
                { id: 'divider-7', label: '', isDivider: true },
                { id: 'term-clean', label: 'Nuclear Clean', icon: <Trash2 size={14} className="text-red-400" /> },
            ]
        },
        {
            id: 'help',
            label: 'Help',
            items: [
                { id: 'help-docs', label: 'Nucleus Documentation', icon: <Monitor size={14} /> },
                { id: 'help-status', label: 'Tiger Status', icon: <CheckCircle2 size={14} className="text-emerald-500" /> },
                { id: 'divider-8', label: '', isDivider: true },
                { id: 'help-reset', label: 'Reset IDE State', icon: <AlertCircle size={14} /> },
            ]
        }
    ];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpenMenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMenuClick = (groupId: string) => {
        setOpenMenu(openMenu === groupId ? null : groupId);
    };

    const handleMouseEnter = (groupId: string) => {
        if (openMenu) setOpenMenu(groupId);
    };

    const handleItemClick = (actionId: string) => {
        onAction(actionId);
        setOpenMenu(null);
    };

    return (
        <div ref={containerRef} className="flex items-center gap-1">
            {menuGroups.map((group) => (
                <div key={group.id} className="relative">
                    <button
                        onClick={() => handleMenuClick(group.id)}
                        onMouseEnter={() => handleMouseEnter(group.id)}
                        className={`
                            px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all
                            ${openMenu === group.id
                                ? 'bg-slate-800 text-white shadow-inner'
                                : 'text-slate-400 hover:text-white hover:bg-slate-900/50'}
                        `}
                    >
                        {group.label}
                    </button>

                    {openMenu === group.id && (
                        <div className="absolute top-full left-0 mt-1 min-w-[220px] bg-slate-950/95 backdrop-blur-xl border border-slate-800 rounded-lg shadow-2xl z-[100] py-1.5 animate-in slide-in-from-top-1 duration-200">
                            {group.items.map((item) => (
                                item.isDivider ? (
                                    <div key={item.id} className="h-px bg-slate-800 my-1.5 mx-2" />
                                ) : (
                                    <button
                                        key={item.id}
                                        onClick={() => handleItemClick(item.id)}
                                        className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] text-slate-300 hover:bg-indigo-600 hover:text-white transition-colors group"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <span className="opacity-70 group-hover:opacity-100">{item.icon || <div className="w-3.5" />}</span>
                                            <span className="font-medium">{item.label}</span>
                                        </div>
                                        {item.shortcut && (
                                            <span className="text-[9px] text-slate-600 font-mono group-hover:text-white/70 ml-4">{item.shortcut}</span>
                                        )}
                                    </button>
                                )
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

// Simple Icon fallback
const MessageSquareIcon = ({ size, className }: { size: number, className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
);
