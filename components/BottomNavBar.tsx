import React from 'react';
import { View, User, Shipment } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

// --- SVG Icons ---

const HomeIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-current" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const ServicePointsIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-current" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const ToMeIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-current" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 11V3m0 8l-3-3m3 3l3-3" />
  </svg>
);

const FromMeIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-current" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v8m0 0l3-3m-3 3l-3-3" />
  </svg>
);

interface BottomNavBarProps {
  currentView: View;
  setView: (view: View) => void;
  onServicePointsClick: () => void;
  currentUser: User | null;
  shipments: Shipment[];
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ currentView, setView, onServicePointsClick, currentUser, shipments }) => {
  const { t } = useLanguage();
  
  const navItems = [
    { label: t('bottomNav.home'), icon: HomeIcon, view: View.HOME },
    { label: t('bottomNav.servicePoints'), icon: ServicePointsIcon, view: null },
    { label: t('bottomNav.toMe'), icon: ToMeIcon, view: View.SHIPMENTS_TO_ME },
    { label: t('bottomNav.fromMe'), icon: FromMeIcon, view: View.SHIPMENTS_FROM_ME },
  ];

  const handleClick = (item: {label: string, view: View | null}) => {
    if (item.view) {
        // If it's a view that requires login, check for user
        if ([View.SHIPMENTS_TO_ME, View.SHIPMENTS_FROM_ME].includes(item.view) && !currentUser) {
            setView(View.LOGIN);
        } else {
            setView(item.view);
        }
    } else if (item.label === t('bottomNav.servicePoints')) {
        onServicePointsClick();
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#F28500]/95 backdrop-blur-lg shadow-[0_-2px_10px_rgba(0,0,0,0.05)] pb-[env(safe-area-inset-bottom)] border-t border-white/20 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item, index) => {
            const isActive = item.view && item.view === currentView;
            return (
              <button 
                key={index} 
                onClick={() => handleClick(item)}
                className={`flex flex-col items-center justify-center text-center group space-y-1 transition-colors w-20 ${
                  isActive ? 'text-white' : 'text-white/80 hover:text-white'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.icon />
                <span className={`text-xs ${isActive ? 'font-extrabold' : 'font-bold'}`}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BottomNavBar;