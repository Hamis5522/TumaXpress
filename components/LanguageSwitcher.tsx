import React from 'react';
import { Language } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

const LanguageSwitcher: React.FC = () => {
    const { language, setLanguage } = useLanguage();
    const languages = {
        [Language.ENGLISH]: 'English',
        [Language.SWAHILI]: 'Kiswahili',
        [Language.LUGANDA]: 'Luganda',
    };

    return (
        <div className="relative">
            <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-white text-slate-700 text-sm font-semibold rounded-md pl-3 pr-8 py-1.5 border border-slate-200 shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/50"
                aria-label="Select language"
            >
                {Object.entries(languages).map(([code, name]) => (
                    <option key={code} value={code} className="text-black">{name}</option>
                ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                 <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
        </div>
    );
};

export default LanguageSwitcher;
