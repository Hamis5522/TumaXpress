
import React from 'react';

interface SplashScreenProps {
  isFading: boolean;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ isFading }) => {
  return (
    <div 
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-primary transition-opacity duration-700 ease-in-out ${isFading ? 'opacity-0' : 'opacity-100'}`}
      aria-hidden={isFading}
    >
      <div className={`text-center text-white animate-fade-in-up transition-all duration-700 ease-in-out ${isFading ? 'transform scale-125 opacity-0' : 'transform scale-100 opacity-100'}`}>
        {/* Logo */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
        {/* App Name */}
        <h1 className="font-display text-5xl font-extrabold mt-4 tracking-tight">
          <span className="text-white">Tuma</span><span className="text-slate-900">Xpress</span>
        </h1>
        {/* Tagline */}
        <p className="text-white/90 text-lg tracking-wider font-bold mt-2">
          Fast | Safe | Affordable
        </p>
      </div>
      <style>{`
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
