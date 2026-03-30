
import React, { useState, useEffect } from 'react';

const Clock: React.FC = () => {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setDate(new Date());
    }, 1000);

    // Cleanup interval on component unmount
    return () => clearInterval(timerId);
  }, []);

  const formatTimePart = (num: number): string => num.toString().padStart(2, '0');

  const hours = formatTimePart(date.getHours());
  const minutes = formatTimePart(date.getMinutes());
  const seconds = formatTimePart(date.getSeconds());

  // Create a blinking effect for the colons by changing opacity
  const colonClass = 'transition-opacity duration-300 ' + (date.getSeconds() % 2 === 0 ? 'opacity-100' : 'opacity-50');

  return (
    <div className="bg-black/50 backdrop-blur-sm p-6 sm:p-8 md:p-10 rounded-2xl shadow-2xl shadow-red-500/10 border border-red-500/20">
        <div 
            className="font-mono text-6xl sm:text-8xl md:text-9xl font-bold text-red-500 tracking-widest flex items-center"
            style={{ textShadow: '0 0 4px #ef4444, 0 0 8px #ef4444, 0 0 16px #ef4444' }}
        >
            <span>{hours}</span>
            <span className={`px-2 ${colonClass}`}>:</span>
            <span>{minutes}</span>
            <span className={`px-2 ${colonClass}`}>:</span>
            <span>{seconds}</span>
        </div>
    </div>
  );
};

export default Clock;
