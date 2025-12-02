import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { SUPPORT_PHONE_NUMBER } from '../constants';

const FloatingActionButton: React.FC = () => {
    const { t } = useLanguage();

    return (
        <a
            href={`tel:${SUPPORT_PHONE_NUMBER}`}
            className="fixed bottom-24 right-4 z-40 w-14 h-14 bg-primary rounded-full flex items-center justify-center text-white shadow-lg hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-transform transform hover:scale-110"
            aria-label={t('fab.supportCall')}
            title={t('fab.supportCall')}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
        </a>
    );
};

export default FloatingActionButton;
