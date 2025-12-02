

import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface OnboardingSlide {
  titleKey: string;
  descriptionKey: string;
  visual: React.ReactNode;
}

// --- Visuals for the slides ---
const WelcomeVisual: React.FC = () => (
    <div className="relative w-64 h-64 text-primary">
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 w-full h-full opacity-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={0.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute w-20 h-20 bottom-2 -right-4 text-secondary-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 2h8a1 1 0 001-1z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18h1a1 1 0 001-1v-3.333a1 1 0 00-.4-1.788L13 9" />
        </svg>
    </div>
);

const AIVisual: React.FC = () => (
    <div className="relative w-64 h-64 text-primary">
        {/* Phone outline */}
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full flex flex-col items-center space-y-4 text-secondary-dark">
            {/* Chat bubble icon */}
            <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            {/* AI/Sparkle icon */}
            <svg xmlns="http://www.w3.org/2000/svg" className="w-14 h-14 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
            {/* Price tag icon */}
            <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 8v5z" />
            </svg>
         </div>
    </div>
);

const TrackingVisual: React.FC = () => (
    <div className="relative w-64 h-64 text-primary">
         <svg xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 w-full h-full opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute top-8 left-10 w-12 h-12 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
         <svg xmlns="http://www.w3.org/2000/svg" className="absolute bottom-8 right-10 w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute inset-0 w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 6" d="M10.215,11.621 C12.823,10.153 15.823,9.003 18,9" />
        </svg>
    </div>
);

const DriverVisual: React.FC = () => (
    <div className="relative w-64 h-64 text-primary">
        {/* Road */}
        <svg className="absolute bottom-16 left-0 w-full h-auto text-slate-300" viewBox="0 0 100 20" fill="currentColor">
            <path d="M0 20 L40 0 L60 0 L100 20 Z" />
        </svg>
        <svg className="absolute bottom-16 left-0 w-full h-auto" viewBox="0 0 100 20" fill="none" stroke="white" strokeWidth="1" strokeDasharray="4 4">
            <line x1="45" y1="5" x2="55" y2="5" />
        </svg>
        
        {/* Car */}
         <svg xmlns="http://www.w3.org/2000/svg" className="absolute h-24 w-24 bottom-16 left-1/2 -translate-x-1/2 text-secondary-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 2h8a1 1 0 001-1z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18h1a1 1 0 001-1v-3.333a1 1 0 00-.4-1.788L13 9" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        
        {/* Money floating */}
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute h-12 w-12 top-8 right-8 text-success animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6.375 6.375 0 006.375-6.375a6.375 6.375 0 00-6.375-6.375a6.375 6.375 0 00-6.375 6.375a6.375 6.375 0 006.375 6.375z" />
        </svg>
    </div>
);


interface OnboardingProps {
  onFinish: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onFinish }) => {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: OnboardingSlide[] = [
    {
      titleKey: 'onboarding.welcome.title',
      descriptionKey: 'onboarding.welcome.description',
      visual: <WelcomeVisual />,
    },
    {
      titleKey: 'onboarding.ai.title',
      descriptionKey: 'onboarding.ai.description',
      visual: <AIVisual />,
    },
    {
      titleKey: 'onboarding.tracking.title',
      descriptionKey: 'onboarding.tracking.description',
      visual: <TrackingVisual />,
    },
    {
      titleKey: 'onboarding.driver.title',
      descriptionKey: 'onboarding.driver.description',
      visual: <DriverVisual />,
    },
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onFinish();
    }
  };
  
  const activeSlide = slides[currentSlide];

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-orange-50 to-white flex flex-col justify-between p-8 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] z-50 animate-fade-in">
      <div className="text-right">
        <button onClick={onFinish} className="text-slate-600 font-semibold hover:text-primary transition">
          {t('onboarding.skip')}
        </button>
      </div>
      
      <div className="flex-grow flex flex-col justify-center items-center overflow-hidden">
        <div key={currentSlide} className="w-full px-4 text-center animate-fade-in">
            <div className="mb-12 h-64 w-64 mx-auto flex items-center justify-center">
                {activeSlide.visual}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 leading-tight">
                {t(activeSlide.titleKey)}
            </h1>
            <p className="mt-4 max-w-sm text-slate-600 mx-auto">
                {t(activeSlide.descriptionKey)}
            </p>
        </div>
      </div>

      <div className="flex flex-col items-center">
        <div className="flex space-x-2 my-8">
          {slides.map((_, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentSlide ? 'w-6 bg-primary' : 'w-2 bg-slate-300'
              }`}
            />
          ))}
        </div>
        <div className="w-full max-w-sm flex items-center gap-4">
            <button
                onClick={handleNext}
                className="w-full py-4 bg-primary text-white text-lg font-bold rounded-xl hover:bg-primary-hover transition-all duration-300 shadow-lg"
            >
                {currentSlide === slides.length - 1 ? t('onboarding.getStarted') : t('onboarding.next')}
            </button>
        </div>
      </div>
       <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Onboarding;