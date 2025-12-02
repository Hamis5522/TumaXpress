
import React from 'react';
import { View, User } from '../types';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '../contexts/LanguageContext';
import { SUPPORT_PHONE_NUMBER } from '../constants';

// --- Icons ---
const TrackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const QuoteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
const SendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>;
const ServicePointIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;
const HelpIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const LegalIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const FraudIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const PhoneIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>;


interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  setView: (view: View) => void;
  currentUser: User | null;
  onLogout: () => void;
  onServicePointsClick: () => void;
}

const DrawerItem: React.FC<{ label: string; icon: React.ReactNode; onClick: () => void }> = ({ label, icon, onClick }) => (
    <button
        onClick={onClick}
        className="w-full flex items-center text-left px-2 py-4 text-slate-700 hover:bg-orange-50 transition-colors group border-b border-slate-200"
    >
        <div className="w-8 h-8 flex items-center justify-center text-slate-500 group-hover:text-primary transition-colors">
            {icon}
        </div>
        <span className="font-semibold ml-4 flex-grow">{label}</span>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
    </button>
);

const SideDrawer: React.FC<SideDrawerProps> = ({ isOpen, onClose, setView, currentUser, onLogout, onServicePointsClick }) => {
    const { t } = useLanguage();
    
    const handleNavigation = (view: View) => {
        setView(view);
        onClose();
    };

    const handleServicePoints = () => {
        onServicePointsClick();
        onClose();
    };
    
    const navItems = [
        { label: t('sideDrawer.trackPackage'), icon: <TrackIcon />, onClick: () => handleNavigation(View.TRACK) },
        { label: t('sideDrawer.getQuote'), icon: <QuoteIcon />, onClick: () => handleNavigation(View.QUOTE) },
        { label: t('sideDrawer.createDelivery'), icon: <SendIcon />, onClick: () => handleNavigation(View.SEND) },
        { label: t('sideDrawer.findServicePoint'), icon: <ServicePointIcon />, onClick: handleServicePoints },
        { label: t('sideDrawer.helpCenter'), icon: <HelpIcon />, onClick: () => handleNavigation(View.HELP_CENTER) },
        { label: t('sideDrawer.legal'), icon: <LegalIcon />, onClick: () => handleNavigation(View.LEGAL_HUB) },
        { label: t('sideDrawer.fraudAwareness'), icon: <FraudIcon />, onClick: () => handleNavigation(View.FRAUD_AWARENESS) },
    ];

    return (
        <div className={`fixed inset-0 z-50 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} aria-hidden={!isOpen}>
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            
            {/* Drawer */}
            <div className={`relative w-80 h-full bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Header */}
                <div className="p-6 border-b border-slate-200">
                    {currentUser ? (
                        <>
                            <h2 className="font-bold text-lg text-slate-800">{currentUser.name}</h2>
                            <p className="text-sm text-slate-500">{currentUser.email}</p>
                            <button onClick={() => { onLogout(); onClose(); }} className="mt-4 w-full px-4 py-2 bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-300 transition">
                                {t('header.logout')}
                            </button>
                        </>
                    ) : (
                        <>
                            <h2 className="font-bold text-lg text-slate-800">{t('sideDrawer.welcomeGuest')}</h2>
                            <div className="flex items-center space-x-3 mt-4">
                                <button onClick={() => handleNavigation(View.LOGIN)} className="w-full px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-hover transition">
                                    {t('sideDrawer.login')}
                                </button>
                                <button onClick={() => handleNavigation(View.REGISTER)} className="w-full px-4 py-2 bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-300 transition">
                                    {t('sideDrawer.signup')}
                                </button>
                            </div>
                        </>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-grow overflow-y-auto px-4">
                     {navItems.map((item) => (
                        <DrawerItem key={item.label} label={item.label} icon={item.icon} onClick={item.onClick} />
                    ))}
                </nav>
                
                {/* Footer */}
                <footer className="bg-white p-6 mt-auto">
                    <a href={`tel:${SUPPORT_PHONE_NUMBER}`} className="w-full flex items-center justify-center space-x-3 mb-6 px-4 py-3 bg-secondary text-white font-bold rounded-xl hover:bg-secondary-dark transition-all duration-300 shadow-lg">
                        <PhoneIcon />
                        <span>{t('fab.supportCall')}</span>
                    </a>
                    
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                        <div>
                            <h3 className="font-display font-bold text-lg leading-tight tracking-tight">
                                <span className="text-slate-800">Tuma</span><span className="text-primary">Xpress</span>
                            </h3>
                        </div>
                      </div>
                      <LanguageSwitcher />
                    </div>
                    <div className="text-xs text-slate-500 border-t border-slate-200 pt-3">
                        <p>{t('sideDrawer.copyright', { year: new Date().getFullYear() })}</p>
                        <p>{t('sideDrawer.version')}</p>
                    </div>
                </footer>
            </div>
        </div>
    );
};


export default SideDrawer;
