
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

// Componente de botón reutilizable
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ onClick, children, className, ...props }) => (
    <button
        type="button"
        onClick={onClick}
        className={`px-6 py-2 text-white font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-opacity-75 transition-all duration-200 ${className}`}
        style={{ textShadow: '0 0 2px #fff' }}
        {...props}>
        {children}
    </button>
);

const Timer: React.FC = () => {
    const [time, setTime] = useState({ h: '00', m: '00', s: '00' });
    const [timeLeft, setTimeLeft] = useState(0);
    const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'finished'>('idle');
    const intervalRef = useRef<number | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Inicializar el audio
    useEffect(() => {
        audioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg');
        audioRef.current.loop = true;
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);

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
    
    // Efecto para manejar la alarma cuando termina
    useEffect(() => {
        if (status === 'finished') {
            audioRef.current?.play().catch(err => console.log("Audio play failed:", err));
        } else {
            audioRef.current?.pause();
            if (audioRef.current) audioRef.current.currentTime = 0;
        }
    }, [status]);


    const handleStart = () => {
        const h = parseInt(time.h, 10) || 0;
        const m = parseInt(time.m, 10) || 0;
        const s = parseInt(time.s, 10) || 0;
        const totalSeconds = h * 3600 + m * 60 + s;
        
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
        // Tomar los últimos 2 dígitos para evitar problemas con el maxLength y el padStart
        const truncatedValue = rawValue.slice(-2);
        const value = parseInt(truncatedValue, 10) || 0;
        
        if (truncatedValue === '' || (value === 0 && truncatedValue.length <= 2)) {
            setTime(prev => ({ ...prev, [unit]: '00' }));
        } else if (value >= 0 && value <= max) {
            setTime(prev => ({ ...prev, [unit]: value.toString().padStart(2, '0') }));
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
    
    // Efecto visual intenso cuando termina
    const finishedClass = status === 'finished' ? 'animate-pulse scale-110' : '';
    const containerClass = `bg-black/50 backdrop-blur-sm p-6 sm:p-8 md:p-10 rounded-2xl shadow-2xl border transition-all duration-300 ${
        status === 'finished' 
            ? 'border-red-500 shadow-red-500/50 bg-red-900/20' 
            : 'border-red-500/20 shadow-red-500/10'
    } ${finishedClass}`;

    return (
        <div className="flex flex-col items-center gap-8">
            <div className={containerClass}>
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
                {status === 'finished' && (
                    <Button onClick={handleReset} className="bg-red-600 animate-bounce hover:bg-red-700 focus:ring-red-500 px-10 py-4 text-xl" aria-label="Stop alarm">
                        DETENER ALARMA
                    </Button>
                )}
            </div>
        </div>
    );
};

export default Timer;
