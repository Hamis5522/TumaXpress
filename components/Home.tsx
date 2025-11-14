
import React from 'react';
import { View, User, Shipment } from '../types';
import Tracking from './Tracking';

interface HomeProps {
  shipments: Shipment[];
  onRaiseDispute: (trackingId: string) => void;
  setView: (view: View) => void;
  currentUser: User | null;
  distances: Record<string, Record<string, number>>;
}

// --- Action Card Component ---
interface ActionCardProps {
  onClick?: () => void;
  href?: string;
  icon: React.ReactNode;
  title: string;
  isNew?: boolean;
}

const ActionCard: React.FC<ActionCardProps> = ({ onClick, href, icon, title, isNew }) => {
  const commonClasses = "bg-white p-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 flex items-center space-x-3 group h-full text-left w-full";
  
  const content = (
    <>
      <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-primary-light rounded-lg text-primary group-hover:bg-orange-200 transition-colors duration-300">
        {icon}
      </div>
      <div className="flex-grow flex items-center space-x-2">
          <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          {isNew && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">NEW</span>
          )}
      </div>
       <div className="flex-shrink-0 text-slate-400 group-hover:text-primary transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </>
  );

  if (href) {
    return <a href={href} className={commonClasses}>{content}</a>;
  }

  return <button onClick={onClick} className={commonClasses}>{content}</button>;
};

// --- Icons for Action Cards ---
const QuoteIcon = () => (
    <div className="relative h-7 w-7 flex items-center justify-center">
        {/* 3D Box */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
        </svg>
        {/* Calculator Icon */}
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
    </div>
);

const CreateIcon = () => (
    <div className="relative h-7 w-7 flex items-center justify-center">
        {/* 3D Box */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
        </svg>
        {/* Plus sign */}
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" />
        </svg>
    </div>
);

const CallIcon = () => (
    <div className="relative h-7 w-7 flex items-center justify-center">
        {/* 3D Box */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
        </svg>
        {/* Phone Icon */}
        <svg xmlns="http://www.w3.org/2000/svg" className="absolute h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
    </div>
);


const Home: React.FC<HomeProps> = ({ shipments, onRaiseDispute, setView, currentUser, distances }) => {
  const handleActionClick = (view: View) => {
    if (currentUser) {
      setView(view);
    } else {
      setView(View.LOGIN);
    }
  };
  
  const handleGuestActionClick = (view: View) => {
      setView(view);
  };

  return (
    <div className="home-hero-background">
      {/* This wrapper constrains the content to the center, similar to the original <main> tag */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <div className="space-y-6">
          {/* Hero Section */}
          <div className="text-center py-6 md:py-8 animate-fade-in">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-800 leading-tight">
              {currentUser ? (
                <>Welcome back, <span className="glass-text">{currentUser.name.split(' ')[0]}</span></>
              ) : (
                <>Hello, <span className="glass-text">Guest</span></>
              )}
            </h1>
          </div>

          {/* Tracking Section */}
          <div className="bg-[#343434]/50 backdrop-blur-md border border-white/20 p-6 sm:p-8 rounded-xl shadow-lg animate-fade-in-up">
            <h2 className="text-lg text-center font-bold text-white mb-6 max-w-xs mx-auto">{currentUser ? 'Or Track Another Shipment' : 'Track Your TumaXpress Package'}</h2>
            <Tracking shipments={shipments} onRaiseDispute={onRaiseDispute} distances={distances} currentUser={currentUser} />
          </div>

          {/* Actions Section */}
          <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 sm:p-8 rounded-xl shadow-lg animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <ActionCard
                icon={<QuoteIcon />}
                title="Get a Quote"
                onClick={() => handleGuestActionClick(View.QUOTE)}
              />
              <ActionCard
                icon={<CreateIcon />}
                title="Create Delivery"
                onClick={() => handleActionClick(View.SEND)}
                isNew
              />
              <ActionCard
                icon={<CallIcon />}
                title="Call for Booking"
                href="tel:+256772123456"
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Add animation styles */}
      <style>{`
        .home-hero-background {
          background-color: #FFFFFF;
        }

        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in {
            animation: fade-in 0.6s ease-out forwards;
        }
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.6s ease-out forwards;
            opacity: 0;
        }
    `}</style>
    </div>
  );
};

export default Home;
