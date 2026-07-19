import React from 'react';
import { TargetEngine, TargetRuntime, ConversionConfig } from '../types';
import { Cpu, Bot, CheckCircle2 } from 'lucide-react';

interface ConfigPanelProps {
  config: ConversionConfig;
  onChange: (config: ConversionConfig) => void;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, onChange }) => {
  
  const toggleRuntime = (runtime: TargetRuntime) => {
    const newRuntimes = config.runtimes.includes(runtime)
      ? config.runtimes.filter(r => r !== runtime)
      : [...config.runtimes, runtime];
    onChange({ ...config, runtimes: newRuntimes });
  };

  return (
    <div className="space-y-6">
      {/* Target Engine */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Cpu className="text-indigo-400" size={20} />
          <h3 className="text-slate-200 font-semibold">Target Engine</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {Object.values(TargetEngine).map((engine) => (
            <button
              key={engine}
              onClick={() => onChange({ ...config, targetEngine: engine })}
              className={`
                flex items-center gap-2 p-3 rounded-lg border text-sm font-medium transition-all
                ${config.targetEngine === engine
                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}
              `}
            >
              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${config.targetEngine === engine ? 'border-indigo-500' : 'border-slate-500'}`}>
                {config.targetEngine === engine && <div className="w-2 h-2 rounded-full bg-indigo-500" />}
              </div>
              {engine}
            </button>
          ))}
        </div>
      </div>

      {/* Target Runtimes */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Bot className="text-emerald-400" size={20} />
          <h3 className="text-slate-200 font-semibold">AI Runtimes</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {Object.values(TargetRuntime).map((runtime) => (
            <button
              key={runtime}
              onClick={() => toggleRuntime(runtime)}
              className={`
                flex items-center justify-between p-3 rounded-lg border text-sm font-medium transition-all
                ${config.runtimes.includes(runtime)
                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}
              `}
            >
              <span>{runtime}</span>
              {config.runtimes.includes(runtime) && <CheckCircle2 size={16} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
