
import React, { useState } from 'react';
import Clock from './components/Clock';
import Timer from './components/Timer';

const App: React.FC = () => {
  const [mode, setMode] = useState<'clock' | 'timer'>('clock');

  const activeButtonStyle = "bg-red-500/30 text-red-400";
  const inactiveButtonStyle = "bg-gray-500/20 text-gray-400 hover:bg-gray-500/30 hover:text-gray-300";

  return (
    <main className="h-screen w-full flex items-center justify-center bg-gray-900 text-white overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black"></div>
      <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'radial-gradient(#fca5a5 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
      
      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Mode Switcher */}
        <div className="flex space-x-2 bg-black/30 backdrop-blur-sm p-1 rounded-lg border border-red-500/20">
            <button 
                onClick={() => setMode('clock')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${mode === 'clock' ? activeButtonStyle : inactiveButtonStyle}`}>
                Reloj
            </button>
            <button 
                onClick={() => setMode('timer')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${mode === 'timer' ? activeButtonStyle : inactiveButtonStyle}`}>
                Temporizador
            </button>
        </div>

        {/* Content */}
        <div className="min-h-[200px]">
          {mode === 'clock' ? <Clock /> : <Timer />}
        </div>
      </div>
    </main>
  );
};

export default App;
