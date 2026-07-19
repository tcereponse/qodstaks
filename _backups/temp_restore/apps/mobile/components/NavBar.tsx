
import React from 'react';
import { View } from '../types';

interface NavBarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const NavBar: React.FC<NavBarProps> = ({ currentView, setCurrentView }) => {
  const tabs = [
    { id: View.DASHBOARD, icon: 'fa-solid fa-house', label: 'Home' },
    { id: View.CHAT, icon: 'fa-solid fa-message', label: 'Chat' },
    { id: View.AGENT, icon: 'fa-solid fa-robot', label: 'Agent' },
    { id: View.PROJECTS, icon: 'fa-solid fa-folder', label: 'Projects' },
    { id: View.SKILLS, icon: 'fa-solid fa-bolt', label: 'Skills' },
    { id: View.CONFIG, icon: 'fa-solid fa-gear', label: 'Config' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#161B22]/90 backdrop-blur-lg border-t border-[#30363D] z-50 flex items-center justify-around px-2 max-w-md mx-auto safe-area-bottom">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setCurrentView(tab.id)}
          className={`flex flex-col items-center gap-1 transition-all duration-200 ${currentView === tab.id ? 'text-[#FF6B35]' : 'text-[#8B949E] hover:text-[#C9D1D9]'
            }`}
        >
          <i className={`${tab.icon} text-lg`}></i>
          <span className="text-[10px] uppercase font-bold tracking-tighter">{tab.label}</span>
          {currentView === tab.id && (
            <div className="w-1 h-1 bg-[#FF6B35] rounded-full mt-0.5"></div>
          )}
        </button>
      ))}
    </nav>
  );
};

export default NavBar;
