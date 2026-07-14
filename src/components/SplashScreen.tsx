import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CloudRain, Sun } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 400); // Small pause for smooth transition
          return 100;
        }
        return prev + 5;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div 
      id="splash-screen-container"
      className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-blue-600 via-blue-500 to-sky-400 text-white z-50 overflow-hidden"
    >
      {/* Decorative ambient blobs for premium visual feel */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-sky-300/10 rounded-full blur-3xl animate-pulse" />

      <div className="flex flex-col items-center max-w-sm px-6 text-center z-10">
        {/* Animated Weather Logo */}
        <div className="relative mb-6">
          <motion.div
            initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
            animate={{ scale: [1, 1.1, 1], rotate: [0, 10, 0], opacity: 1 }}
            transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
            className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center border border-white/20 shadow-2xl shadow-blue-500/30"
          >
            <div className="relative">
              <Sun className="w-12 h-12 text-amber-300 animate-spin" style={{ animationDuration: '10s' }} />
              <CloudRain className="w-10 h-10 text-white absolute -bottom-2 -right-2 drop-shadow-md" />
            </div>
          </motion.div>
        </div>

        {/* Branded Title */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-4xl font-extrabold tracking-tight"
        >
          WeatherNow
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-sm font-medium tracking-wider uppercase mt-2 text-blue-100"
        >
          Global Real-Time Weather
        </motion.p>

        {/* Loading Progress Bar */}
        <div className="w-48 bg-white/20 h-1.5 rounded-full mt-12 overflow-hidden border border-white/5 backdrop-blur-sm">
          <motion.div 
            className="bg-white h-full shadow-[0_0_8px_rgba(255,255,255,0.8)]"
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'easeOut' }}
          />
        </div>
        
        <span className="text-xs text-blue-100/70 font-mono mt-3">
          {progress}%
        </span>
      </div>

      {/* Modern credit footer inside the splash */}
      <div className="absolute bottom-6 text-xs text-blue-100/50 font-medium">
        Material Design 3 Edition
      </div>
    </div>
  );
}
