
import React from 'react';
import { GatewayState } from '../types';

interface HeaderProps {
  gateway: GatewayState;
}

const Header: React.FC<HeaderProps> = ({ gateway }) => {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-[#161B22]/80 backdrop-blur-md border-b border-[#30363D] z-50 flex items-center justify-between px-4 max-w-md mx-auto">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-[#FF6B35] rounded-lg flex items-center justify-center">
          <i className="fa-solid fa-bolt text-white text-sm"></i>
        </div>
        <div>
          <h1 className="text-sm font-bold text-white tracking-wider">QOD GATEWAY</h1>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[#3FB950] animate-pulse"></div>
            <p className="text-[9px] text-[#3FB950] uppercase font-bold flex items-center gap-1">
               {gateway.connectionType === 'wifi' ? <i className="fa-solid fa-wifi"></i> : <i className="fa-solid fa-cloud"></i>}
               {gateway.connectionType === 'wifi' ? 'Home' : 'Remote'}
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4 text-[10px]">
        <div className="text-right">
          <p className="text-[#8B949E]">LATENCY</p>
          <p className={`font-bold ${gateway.latency < 20 ? 'text-[#3FB950]' : 'text-[#FF6B35]'}`}>
            {gateway.latency}ms
          </p>
        </div>
        <div className="w-px h-6 bg-[#30363D]"></div>
        <div className="text-right">
          <p className="text-[#8B949E]">MODEL</p>
          <p className="text-white font-bold">{gateway.activeModel}</p>
        </div>
      </div>
    </header>
  );
};

export default Header;
