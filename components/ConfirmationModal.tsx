import React from 'react';
import { Shipment } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface ConfirmationModalProps {
  shipment: Shipment;
  onClose: () => void;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ shipment, onClose }) => {
  const { t } = useLanguage();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/80 backdrop-blur-lg border border-white/40 rounded-2xl shadow-2xl max-w-md w-full p-8 relative transform transition-all animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>
        
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-primary-light mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">{t('confirmation.title')}</h2>
          <p className="text-slate-600 mt-2">{t('confirmation.subtitle')}</p>
        </div>

        <div className="mt-8 space-y-4">
            <div className="bg-white/70 p-4 rounded-lg border-2 border-dashed border-slate-300 text-center">
                <p className="text-sm font-semibold text-slate-500 uppercase">{t('confirmation.trackingId')}</p>
                <p className="text-2xl font-bold text-primary tracking-widest font-mono">{shipment.trackingId}</p>
            </div>
            <div className="bg-white/70 p-4 rounded-lg border-2 border-dashed border-slate-300 text-center">
                <p className="text-sm font-semibold text-slate-500 uppercase">{t('confirmation.pickupCode')}</p>
                <p className="text-4xl font-extrabold text-slate-800 tracking-wider">{shipment.pickupCode}</p>
            </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500">{t('confirmation.shareInstruction')}</p>
        </div>

        <div className="mt-8">
            <button 
                onClick={onClose}
                className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-hover transition-all duration-300 shadow-lg"
            >
                {t('common.done')}
            </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px) scale(0.95); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ConfirmationModal;
