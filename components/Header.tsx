
import React from 'react';
import { View, User, UserRole } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface HeaderProps {
  currentView: View;
  setView: (view: View) => void;
  currentUser: User | null;
  onLogout: () => void;
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setView, currentUser, onLogout, onMenuClick }) => {
  const { t } = useLanguage();

  const adminPanelLabel = currentUser?.role === UserRole.SUPER_ADMIN ? t('header.superAdminPanel') : t('header.adminPanel');
  
  const navItems = [
    { id: View.HOME, label: t('header.home'), roles: [UserRole.SENDER] },
    { id: View.SEND, label: t('header.send'), roles: [UserRole.SENDER] },
    { id: View.TRACK, label: t('header.track'), roles: [UserRole.SENDER] },
    { id: View.ADMIN_DASHBOARD, label: adminPanelLabel, roles: [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.SUPPORT_AGENT] },
  ];

  const visibleNavItems = navItems.filter(item => currentUser && item.roles.includes(currentUser.role));

  return (
    <header className="bg-primary backdrop-blur-lg border-b border-orange-900/50 sticky top-0 z-40 pt-[env(safe-area-inset-top)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <div className="flex justify-between items-center py-3">
          <div className="flex items-center space-x-4">
            {/* Menu Icon */}
            <button onClick={onMenuClick} className="text-white p-1 rounded-md hover:bg-white/20 transition-colors">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Logo */}
            <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setView(View.HOME)}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              <div>
                <span className="font-display text-2xl font-extrabold tracking-tight">
                  <span className="text-white">Tuma</span><span className="text-slate-900">Xpress</span>
                </span>
                <p className="text-white/90 text-[11px] tracking-wider font-normal">{t('common.tagline')}</p>
              </div>
            </div>
          </div>
          
          {/* Navigation for Logged-in Users */}
          <nav className="hidden md:flex items-center space-x-6">
            {currentUser && visibleNavItems.map(item => (
              <button key={item.id} onClick={() => setView(item.id)} className={`text-sm font-semibold transition-colors ${currentView === item.id ? 'text-white underline decoration-2 underline-offset-4' : 'text-primary-light hover:text-white'}`}>
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {/* Auth Buttons */}
            {currentUser ? (
              <div className="flex items-center space-x-3">
                <span className="hidden md:inline text-sm text-primary-light">{t('header.greeting', { name: currentUser.name.split(' ')[0] })}</span>
                 <button onClick={onLogout} className="px-4 py-2 bg-white text-primary text-sm font-semibold rounded-lg hover:bg-orange-100 transition shadow-sm">
                    {t('header.logout')}
                </button>
              </div>
            ) : (
               <div className="flex items-center space-x-2">
                 <button onClick={() => setView(View.LOGIN)} className="text-sm font-semibold text-white hover:text-primary-light transition-colors">
                   {t('header.signIn')}
                 </button>
                 <span className="text-white/50">|</span>
                 <button onClick={() => setView(View.REGISTER)} className="text-sm font-semibold text-white hover:text-primary-light transition-colors">
                   {t('header.register')}
                 </button>
               </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
