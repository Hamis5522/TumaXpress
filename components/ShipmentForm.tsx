
import React, { useState, useCallback } from 'react';
import { Shipment, PersonDetails, PackageDetails, ShipmentStatus, PackageSize, AnalyzedPackageDetails, Urgency, DeliveryType, Address } from '../types';
import { analyzePackageDetails } from '../services/geminiService';
import Loader from './Loader';

interface ShipmentFormProps {
  onInitiatePayment: (shipment: Omit<Shipment, 'paymentStatus' | 'vehicleType' | 'country'>) => void;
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

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input {...props} className="w-full px-4 py-2.5 bg-white/80 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200" />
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

const ShipmentForm: React.FC<ShipmentFormProps> = ({ onInitiatePayment, towns, distances }) => {
  const [sender, setSender] = useState<PersonDetails>({ name: '', phone: '' });
  const [receiver, setReceiver] = useState<PersonDetails>({ name: '', phone: '', address: { street: '', details: ''} });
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
    // --- Core Price Calculation ---

    // 1. Base Fee: A flat fee for every shipment.
    let total = PRICING.BASE_FEE;

    // 2. Distance Cost: Calculated based on the route.
    const distance = distances[origin]?.[destination] || distances[destination]?.[origin] || PRICING.DEFAULT_DISTANCE_KM;
    total += distance * PRICING.PRICE_PER_KM;
    
    // 3. Size Surcharge: Based on the package size.
    total += PRICING.SIZE_SURCHARGE[details.size] || 0;
    
    // 4. Fragile Surcharge: An extra fee for delicate items.
    if (details.isFragile) {
        total += PRICING.FRAGILE_SURCHARGE;
    }

    // 5. Home Delivery Surcharge: If not picking up from a service point.
    if (deliveryType === DeliveryType.HOME_DELIVERY) {
        total += PRICING.HOME_DELIVERY_SURCHARGE;
    }

    // 6. Urgency Multiplier: Express shipments cost more.
    if (urgency === Urgency.EXPRESS) {
        total *= PRICING.EXPRESS_MULTIPLIER;
    }

    // 7. Final Rounding: Round up to the nearest 100 UGX.
    return Math.ceil(total / 100) * 100;

  }, [origin, destination, urgency, deliveryType, distances]);

  const handleAnalyzePackage = useCallback(async () => {
    if (!packageDescription.trim()) {
      setError("Please provide a package description.");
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
  }, [packageDescription, calculatePrice]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!analyzedDetails) {
        setError("Please analyze the package before creating the shipment.");
        return;
    }

    if(!sender.name || !sender.phone || !receiver.name || !receiver.phone){
        setError("Please fill in all sender and receiver details.");
        return;
    }

    if(deliveryType === DeliveryType.HOME_DELIVERY && (!receiver.address?.street || !receiver.address?.details)) {
        setError("Please provide the full home address for the receiver.");
        return;
    }
    
    if(origin === destination) {
        setError("Origin and destination cannot be the same.");
        return;
    }

    const packageDetails: PackageDetails = {
      ...analyzedDetails,
      description: packageDescription,
      price,
    };

    const finalReceiverDetails: PersonDetails = deliveryType === DeliveryType.HOME_DELIVERY
        ? receiver
        : { name: receiver.name, phone: receiver.phone };

    const newShipment: Omit<Shipment, 'paymentStatus' | 'vehicleType' | 'country'> = {
      trackingId: `TMAX-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      pickupCode: Math.floor(1000 + Math.random() * 9000).toString(),
      sender,
      receiver: finalReceiverDetails,
      origin,
      destination,
      deliveryType,
      packageDetails,
      status: ShipmentStatus.AWAITING_DROPOFF,
      createdAt: new Date(),
      urgency,
    };
    onInitiatePayment(newShipment);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Section title="1. People">
        <div>
          <label className="block text-sm font-semibold text-slate-600 mb-2">Sender's Name</label>
          <Input type="text" value={sender.name} onChange={(e) => setSender({ ...sender, name: e.target.value })} required placeholder="John Doe" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-600 mb-2">Sender's Phone</label>
          <Input type="tel" value={sender.phone} onChange={(e) => setSender({ ...sender, phone: e.target.value })} required placeholder="07XXXXXXXX" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-600 mb-2">Receiver's Name</label>
          <Input type="text" value={receiver.name} onChange={(e) => setReceiver({ ...receiver, name: e.target.value })} required placeholder="Jane Smith" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-600 mb-2">Receiver's Phone</label>
          <Input type="tel" value={receiver.phone} onChange={(e) => setReceiver({ ...receiver, phone: e.target.value })} required placeholder="07XXXXXXXX" />
        </div>
        {deliveryType === DeliveryType.HOME_DELIVERY && (
            <>
                <div className="md:col-span-2 -mb-2 mt-2">
                    <p className="text-sm font-semibold text-slate-600">Receiver's Home Address</p>
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-2">Street / Area</label>
                    <Input type="text" value={receiver.address?.street || ''} onChange={(e) => setReceiver({ ...receiver, address: { ...receiver.address, street: e.target.value } as Address })} required placeholder="e.g., Makerere Hill Road" />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-600 mb-2">Apartment, Landmark, etc.</label>
                    <Input type="text" value={receiver.address?.details || ''} onChange={(e) => setReceiver({ ...receiver, address: { ...receiver.address, details: e.target.value } as Address })} required placeholder="e.g., Akamwesi Hostel, Room 12" />
                </div>
            </>
        )}
      </Section>

      <Section title="2. Route & Delivery">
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
        <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">3. Package &amp; Pricing</h2>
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
            {isAnalyzing ? <><Loader /> Analyzing...</> : "Analyze Package & Get Price"}
          </button>
        </div>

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
            <div className="pt-4 border-t border-primary/20 mt-4">
              <p className="text-2xl font-extrabold text-slate-800">Price: <span className="text-primary">UGX {price.toLocaleString()}</span></p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-error-light border border-error/30 rounded-lg flex items-center space-x-3 animate-fade-in">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-error-text flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-error-text text-sm font-semibold">{error}</p>
        </div>
      )}

      <div>
        <button type="submit" disabled={!analyzedDetails || isAnalyzing} className="w-full py-4 bg-primary text-white text-lg font-bold rounded-xl hover:bg-primary-hover disabled:bg-slate-400 transition-all duration-300 shadow-lg hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-primary/50">
          Proceed to Payment
        </button>
      </div>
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

export default ShipmentForm;
