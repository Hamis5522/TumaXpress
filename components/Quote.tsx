import React, { useState, useCallback } from 'react';
import { View, PackageSize, AnalyzedPackageDetails, Urgency, DeliveryType, Address } from '../types';
import { analyzePackageDetails } from '../services/geminiService';
import Loader from './Loader';

interface QuoteProps {
  setView: (view: View) => void;
  towns: string[];
  distances: Record<string, Record<string, number>>;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
    <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">{title}</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {children}
    </div>
  </div>
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200 bg-white/80" />
);

// Pricing constants for clarity and easy updates
const PRICING = {
    BASE_FEE: 2000,
    PRICE_PER_KM: 50,
    DEFAULT_DISTANCE_KM: 150,
    SIZE_SURCHARGE: {
        [PackageSize.SMALL]: 0,
        [PackageSize.MEDIUM]: 3000,
        [PackageSize.LARGE]: 7000,
    },
    FRAGILE_SURCHARGE: 2500,
    HOME_DELIVERY_SURCHARGE: 7000,
    EXPRESS_MULTIPLIER: 1.5,
};

const Quote: React.FC<QuoteProps> = ({ setView, towns, distances }) => {
  const [origin, setOrigin] = useState<string>(towns[0]);
  const [destination, setDestination] = useState<string>(towns[1]);
  const [packageDescription, setPackageDescription] = useState<string>('');
  const [urgency, setUrgency] = useState<Urgency>(Urgency.STANDARD);
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(DeliveryType.SERVICE_POINT);
  
  const [analyzedDetails, setAnalyzedDetails] = useState<AnalyzedPackageDetails | null>(null);
  const [price, setPrice] = useState<number>(0);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPackageDescription(e.target.value);
    setAnalyzedDetails(null);
    setPrice(0);
    setError(null);
  };

  const calculatePrice = useCallback((details: AnalyzedPackageDetails): number => {
    let total = PRICING.BASE_FEE;
    const distance = distances[origin]?.[destination] || distances[destination]?.[origin] || PRICING.DEFAULT_DISTANCE_KM;
    total += distance * PRICING.PRICE_PER_KM;
    total += PRICING.SIZE_SURCHARGE[details.size] || 0;
    if (details.isFragile) {
        total += PRICING.FRAGILE_SURCHARGE;
    }
    if (deliveryType === DeliveryType.HOME_DELIVERY) {
        total += PRICING.HOME_DELIVERY_SURCHARGE;
    }
    if (urgency === Urgency.EXPRESS) {
        total *= PRICING.EXPRESS_MULTIPLIER;
    }
    return Math.ceil(total / 100) * 100;
  }, [origin, destination, urgency, deliveryType, distances]);

  const handleAnalyzePackage = useCallback(async () => {
    if (!packageDescription.trim()) {
      setError("Please provide a package description.");
      return;
    }
     if(origin === destination) {
        setError("Origin and destination cannot be the same.");
        return;
    }
    setIsAnalyzing(true);
    setError(null);
    try {
      const details = await analyzePackageDetails(packageDescription);
      setAnalyzedDetails(details);
      const calculatedPrice = calculatePrice(details);
      setPrice(calculatedPrice);
    } catch (e: any) {
      setError(e.message || "Failed to analyze package.");
      setAnalyzedDetails(null);
      setPrice(0);
    } finally {
      setIsAnalyzing(false);
    }
  }, [packageDescription, calculatePrice, origin, destination]);

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-8">
      <Section title="1. Route & Delivery">
        <div>
          <label className="block text-sm font-semibold text-slate-600 mb-2">Origin (From)</label>
          <Select value={origin} onChange={(e) => setOrigin(e.target.value)}>
            {towns.map(town => <option key={town} value={town}>{town}</option>)}
          </Select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-600 mb-2">Destination (To)</label>
          <Select value={destination} onChange={(e) => setDestination(e.target.value)}>
            {towns.map(town => <option key={town} value={town}>{town}</option>)}
          </Select>
        </div>
        <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-slate-600 mb-2">Delivery Method</label>
            <div className="flex rounded-lg bg-orange-100 p-1">
                <button type="button" onClick={() => setDeliveryType(DeliveryType.SERVICE_POINT)} className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-all ${deliveryType === DeliveryType.SERVICE_POINT ? 'bg-white shadow' : 'text-slate-600'}`}>
                    Service Point Pickup
                </button>
                <button type="button" onClick={() => setDeliveryType(DeliveryType.HOME_DELIVERY)} className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-all ${deliveryType === DeliveryType.HOME_DELIVERY ? 'bg-white shadow' : 'text-slate-600'}`}>
                    Home Delivery
                </button>
            </div>
        </div>
      </Section>

      <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">2. Package &amp; Pricing</h2>
        <div>
          <label htmlFor="description" className="block text-sm font-semibold text-slate-600 mb-2">Describe the package contents</label>
          <textarea
            id="description"
            value={packageDescription}
            onChange={handleDescriptionChange}
            rows={3}
            className="w-full px-4 py-2.5 bg-white/80 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200"
            placeholder="e.g., A medium-sized box with books and a fragile vase."
          />
        </div>
        <div className="mt-4">
          <label className="block text-sm font-semibold text-slate-600 mb-2">Service Level</label>
            <div className="flex rounded-lg bg-orange-100 p-1">
                <button type="button" onClick={() => setUrgency(Urgency.STANDARD)} className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-all ${urgency === Urgency.STANDARD ? 'bg-white shadow' : 'text-slate-600'}`}>
                    Standard
                </button>
                <button type="button" onClick={() => setUrgency(Urgency.EXPRESS)} className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-all ${urgency === Urgency.EXPRESS ? 'bg-white shadow' : 'text-slate-600'}`}>
                    Express
                </button>
            </div>
        </div>
        <div className="mt-4">
          <button type="button" onClick={handleAnalyzePackage} disabled={isAnalyzing || !packageDescription} className="w-full md:w-auto flex justify-center items-center px-6 py-2 bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-900 disabled:bg-slate-400 transition shadow-sm">
            {isAnalyzing ? <><Loader /> Analyzing...</> : "Analyze Package & Get Quote"}
          </button>
        </div>
        {error && <p className="text-error text-sm mt-3 font-medium">{error}</p>}

        {analyzedDetails && (
          <div className="mt-6 p-4 bg-primary-light border border-primary/20 rounded-lg space-y-3 animate-fade-in">
            <h3 className="font-bold text-primary-text">AI Analysis Complete</h3>
            <p className="text-sm text-slate-700"><strong>Size:</strong> <span className="capitalize bg-white text-primary-text px-2 py-0.5 rounded-full font-semibold">{analyzedDetails.size}</span></p>
            <p className="text-sm text-slate-700"><strong>Category:</strong> <span className="capitalize">{analyzedDetails.category}</span></p>
            <p className="text-sm text-slate-700"><strong>Fragile:</strong> {analyzedDetails.isFragile ? 'Yes' : 'No'}</p>
            <div className="flex items-start text-sm text-slate-700 bg-white/50 p-3 rounded-md">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-warning-text mr-2 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                    <strong className="block font-semibold">Packaging Tip:</strong>
                    <span>{analyzedDetails.packagingSuggestion}</span>
                </div>
            </div>
          </div>
        )}
      </div>

      {analyzedDetails && price > 0 && (
        <div className="mt-8 text-center bg-primary-light p-6 rounded-xl animate-fade-in border-2 border-dashed border-primary/40">
          <h3 className="text-lg font-bold text-primary-text">Your Quote is Ready!</h3>
          <p className="text-4xl font-extrabold text-slate-800 my-4">Price: <span className="text-primary">UGX {price.toLocaleString()}</span></p>
          <p className="text-slate-600 mb-6">To complete your delivery, please sign in or create an account.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setView(View.LOGIN)}
              className="w-full py-3 bg-primary text-white text-lg font-bold rounded-xl hover:bg-primary-hover transition-all duration-300 shadow-lg"
            >
              Sign In to Continue
            </button>
            <button
              onClick={() => setView(View.REGISTER)}
              className="w-full py-3 bg-secondary text-white text-lg font-bold rounded-xl hover:bg-secondary-hover transition-all duration-300 shadow-lg"
            >
              Register to Send
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.4s ease-out forwards;
        }
    `}</style>
    </form>
  );
};

export default Quote;