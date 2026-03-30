
import React, { useState, useEffect, useRef } from 'react';

// Componente de entrada de tiempo reutilizable para mantener el código limpio
const TimerInput = ({ value, onChange }: { value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) => (
    <input
        type="text"
        pattern="\d*"
        maxLength={2}
        value={value}
        onChange={onChange}
        className="w-24 sm:w-32 md:w-40 bg-transparent text-center outline-none"
        onFocus={(e) => e.target.select()}
        aria-label="time input"
    />
);

const Timer: React.FC = () => {
    const [time, setTime] = useState({ h: '00', m: '00', s: '00' });
    const [timeLeft, setTimeLeft] = useState(0);
    const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'finished'>('idle');
    const intervalRef = useRef<number | null>(null);

    // Efecto para manejar el intervalo del temporizador
    useEffect(() => {
        if (status !== 'running') {
            if (intervalRef.current) clearInterval(intervalRef.current);
            return;
        }

        intervalRef.current = window.setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    if (intervalRef.current) clearInterval(intervalRef.current);
                    setStatus('finished');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [status]);
    
    // Efecto para manejar el estado 'finished'
    useEffect(() => {
        if (status === 'finished') {
            const timeoutId = setTimeout(() => {
                setStatus('idle');
                setTime({ h: '00', m: '00', s: '00' });
            }, 3000); // Reiniciar a 'idle' después de 3 segundos
            return () => clearTimeout(timeoutId);
        }
    }, [status]);


    const handleStart = () => {
        const totalSeconds = parseInt(time.h) * 3600 + parseInt(time.m) * 60 + parseInt(time.s);
        if (totalSeconds > 0) {
            setTimeLeft(totalSeconds);
            setStatus('running');
        }
    };

    const handlePauseResume = () => {
        setStatus(status === 'running' ? 'paused' : 'running');
    };

    const handleReset = () => {
        setStatus('idle');
        setTimeLeft(0);
        setTime({ h: '00', m: '00', s: '00' });
    };
    
    const handleInputChange = (unit: 'h' | 'm' | 's', max: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value.replace(/[^0-9]/g, '');
        const value = parseInt(rawValue) || 0;
        
        if (rawValue === '' || value === 0) {
            setTime(prev => ({ ...prev, [unit]: '00' }));
        } else if (value >= 0 && value <= max) {
            setTime(prev => ({ ...prev, [unit]: rawValue.padStart(2, '0') }));
        }
    };
    
    const formatTime = (timeInSeconds: number) => {
        const h = Math.floor(timeInSeconds / 3600);
        const m = Math.floor((timeInSeconds % 3600) / 60);
        const s = timeInSeconds % 60;
        return {
            h: h.toString().padStart(2, '0'),
            m: m.toString().padStart(2, '0'),
            s: s.toString().padStart(2, '0'),
        };
    };

    const formattedTime = formatTime(timeLeft);
    const showInputs = status === 'idle';

    const timeDisplayClass = `font-mono text-6xl sm:text-8xl md:text-9xl font-bold text-red-500 tracking-widest flex items-center transition-opacity duration-300`;
    const glowingTextStyle = { textShadow: '0 0 4px #ef4444, 0 0 8px #ef4444, 0 0 16px #ef4444' };
    const colonClass = 'transition-opacity duration-300 ' + (timeLeft % 2 === 0 ? 'opacity-100' : 'opacity-50');
    const finishedClass = status === 'finished' ? 'animate-pulse' : '';

    const Button = ({ onClick, children, className, ...props }: React.ComponentProps<'button'>) => (
        <button
            onClick={onClick}
            className={`px-6 py-2 text-white font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-opacity-75 transition-all duration-200 ${className}`}
            style={{ textShadow: '0 0 2px #fff' }}
            {...props}>
            {children}
        </button>
    );

    return (
        <div className="flex flex-col items-center gap-8">
            <div className={`bg-black/50 backdrop-blur-sm p-6 sm:p-8 md:p-10 rounded-2xl shadow-2xl shadow-red-500/10 border border-red-500/20 ${finishedClass}`}>
                <div className={timeDisplayClass} style={glowingTextStyle}>
                    {showInputs ? (
                        <>
                            <TimerInput value={time.h} onChange={handleInputChange('h', 99)} />
                            <span className="px-2" aria-hidden="true">:</span>
                            <TimerInput value={time.m} onChange={handleInputChange('m', 59)} />
                            <span className="px-2" aria-hidden="true">:</span>
                            <TimerInput value={time.s} onChange={handleInputChange('s', 59)} />
                        </>
                    ) : (
                        <>
                            <span>{formattedTime.h}</span>
                            <span className={`px-2 ${colonClass}`} aria-hidden="true">:</span>
                            <span>{formattedTime.m}</span>
                            <span className={`px-2 ${colonClass}`} aria-hidden="true">:</span>
                            <span>{formattedTime.s}</span>
                        </>
                    )}
                </div>
            </div>

            <div className="flex space-x-4">
                {status === 'idle' && (
                    <Button onClick={handleStart} className="bg-red-500/80 hover:bg-red-600 focus:ring-red-400" aria-label="Start timer">
                        Iniciar
                    </Button>
                )}
                {(status === 'running' || status === 'paused') && (
                    <>
                        <Button onClick={handlePauseResume} className="bg-yellow-500/80 hover:bg-yellow-600 focus:ring-yellow-400" aria-label={status === 'running' ? 'Pause timer' : 'Resume timer'}>
                            {status === 'running' ? 'Pausar' : 'Reanudar'}
                        </Button>
                        <Button onClick={handleReset} className="bg-gray-600/80 hover:bg-gray-700 focus:ring-gray-500" aria-label="Reset timer">
                            Reiniciar
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
};

export default Timer;
