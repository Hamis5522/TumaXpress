
import React, { useState, useMemo, useEffect } from 'react';
import { Country, ServicePoint } from '../types';
import { COUNTRY_DATA } from '../data/countryData';

interface ServicePointsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCountry: Country;
  countryData: typeof COUNTRY_DATA;
}

const ServicePointsModal: React.FC<ServicePointsModalProps> = ({ isOpen, onClose, initialCountry, countryData }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<Country>(initialCountry);

  useEffect(() => {
    if (isOpen) {
      setSelectedCountry(initialCountry);
    }
  }, [isOpen, initialCountry]);

  const servicePointsForCountry = useMemo(() => {
    return countryData[selectedCountry]?.servicePoints || [];
  }, [selectedCountry, countryData]);

  const townsWithServicePoints = useMemo(() => {
    const towns = new Set(servicePointsForCountry.map(sp => sp.town));
    return Array.from(towns)
      // FIX: Explicitly type `town` as string to resolve TypeScript inference error.
      .filter((town: string) => town.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort();
  }, [servicePointsForCountry, searchTerm]);
  
  const totalServicePoints = servicePointsForCountry.length;

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white/80 backdrop-blur-lg border border-white/40 rounded-2xl shadow-2xl max-w-lg w-full relative transform transition-all animate-fade-in-up flex flex-col"
        style={{ maxHeight: '80vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-6 border-b border-slate-200 sticky top-0 bg-white/80 backdrop-blur-lg rounded-t-2xl z-10">
          <h2 className="text-xl font-bold text-slate-800">Explore our Service Points</h2>
          <p className="text-sm text-slate-600 mt-1">We have {totalServicePoints} service points across {townsWithServicePoints.length} towns in {selectedCountry}.</p>
          <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="p-6 border-b border-slate-200">
            <div className="space-y-2">
                 <label className="block text-sm font-semibold text-slate-600">Select a Country</label>
                 <select
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value as Country)}
                    className="w-full px-4 py-2.5 bg-white/80 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200"
                 >
                    {Object.values(Country).map(c => <option key={c} value={c}>{c}</option>)}
                 </select>
            </div>
             <div className="mt-4 space-y-2">
                <label className="block text-sm font-semibold text-slate-600">Search for a Town</label>
                 <input
                    type="text"
                    placeholder="e.g., Kampala, Nairobi..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/80 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200"
                />
            </div>
        </div>
        
        <main className="p-6 pt-4 overflow-y-auto">
          {townsWithServicePoints.length > 0 ? (
            <div className="space-y-6">
              {townsWithServicePoints.map(town => (
                <div key={town}>
                  <h3 className="font-bold text-lg text-primary-text flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {town}
                  </h3>
                  <div className="mt-2 pl-7 space-y-3">
                    {servicePointsForCountry
                      .filter(sp => sp.town === town)
                      .map(sp => (
                        <div key={sp.id} className="border-l-2 border-primary-light pl-4">
                          <p className="font-semibold text-slate-800">{sp.name}</p>
                          <p className="text-sm text-slate-600">{sp.address}</p>
                          <p className="text-sm font-medium text-primary">{sp.phone}</p>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-500 py-8">
              {searchTerm 
                ? "No towns found matching your search."
                : `No service points have been added for ${selectedCountry} yet.`}
            </p>
          )}
        </main>
      </div>
       <style>{`
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in {
            animation: fade-in 0.3s ease-out forwards;
        }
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

export default ServicePointsModal;
