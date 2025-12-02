import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { User, Language } from '../types';

interface LanguageContextType {
    language: Language;
    setLanguage: (language: Language) => void;
    t: (key: string, options?: { [key: string]: string | number }) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};

const loadTranslations = async (lang: Language): Promise<Record<string, any>> => {
    try {
        const response = await fetch(`./locales/${lang}.json`);
        if (!response.ok) {
            console.error(`Could not load ${lang}.json, falling back to English.`);
            throw new Error(`Could not load ${lang}.json`);
        }
        return await response.json();
    } catch (error) {
        const response = await fetch('./locales/en.json');
        return await response.json();
    }
};

const getNestedValue = (obj: any, path: string): string => {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj) || path;
};

const PREFERRED_LANGUAGE_KEY = 'tumaxpress-preferred-language';

export const LanguageProvider: React.FC<{ children: React.ReactNode; currentUser: User | null }> = ({ children, currentUser }) => {
    const [language, setLanguageState] = useState<Language>(() => {
        return (localStorage.getItem(PREFERRED_LANGUAGE_KEY) as Language) || Language.ENGLISH;
    });
    const [translations, setTranslations] = useState<Record<string, any>>({});

    useEffect(() => {
        loadTranslations(language).then(setTranslations);
    }, [language]);

    useEffect(() => {
        if (currentUser?.preferredLanguage && currentUser.preferredLanguage !== language) {
            setLanguageState(currentUser.preferredLanguage);
            localStorage.setItem(PREFERRED_LANGUAGE_KEY, currentUser.preferredLanguage);
        }
    }, [currentUser, language]);

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
        localStorage.setItem(PREFERRED_LANGUAGE_KEY, lang);
    };

    const t = useCallback((key: string, options?: { [key: string]: string | number }): string => {
        let translation = getNestedValue(translations, key);
        if (options) {
            Object.keys(options).forEach(optionKey => {
                const regex = new RegExp(`{{${optionKey}}}`, 'g');
                translation = translation.replace(regex, String(options[optionKey]));
            });
        }
        return translation;
    }, [translations]);

    const value = { language, setLanguage, t };

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
};
