import React from 'react';
import { View } from '../types';

interface LegalHubProps {
    setView: (view: View) => void;
}

const LegalLinkItem: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
    <button onClick={onClick} className="w-full flex justify-between items-center py-5 text-left group">
        <span className="font-semibold text-slate-700 group-hover:text-primary transition-colors">{label}</span>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
    </button>
);

const LegalHub: React.FC<LegalHubProps> = ({ setView }) => {
    const legalItems = [
        { label: 'Legal Notice', view: View.LEGAL_NOTICE },
        { label: 'End-User Licence Agreement', view: View.EULA },
        { label: 'Privacy Statement', view: View.PRIVACY_STATEMENT },
        { label: 'Dispute Resolution Policy', view: View.DISPUTE_RESOLUTION },
    ];

    return (
        <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg animate-fade-in">
            <h1 className="text-3xl font-bold text-slate-800 mb-4 border-b border-slate-200 pb-4">Legal</h1>
            <div className="divide-y divide-slate-200">
                {legalItems.map(item => (
                    <LegalLinkItem
                        key={item.view}
                        label={item.label}
                        onClick={() => setView(item.view)}
                    />
                ))}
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

export default LegalHub;
