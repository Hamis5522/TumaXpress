import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Shipment, Urgency, ShipmentStatus, Country, FoundItemReport } from '../types';
import DriverLocationTracker from './DriverLocationTracker';
import { calculateMatchScoreForDriver } from '../services/matchingService';
import { getETA } from '../services/etaService';
import DriverWallet from './DriverWallet';
import { notificationService } from '../services/notificationService';
import { useLanguage } from '../contexts/LanguageContext';
import { PLATFORM_COMMISSION_RATE } from '../constants';

interface CountryData {
    towns: string[];
    distances: Record<string, Record<string, number>>;
    routes: string[][];
}

interface DriverDashboardProps {
  availableShipments: Shipment[];
  myActiveShipments: Shipment[];
  allMyShipments: Shipment[];
  onAcceptShipment: (trackingId: string) => void;
  onReportFound: (data: Omit<FoundItemReport, 'id' | 'foundById' | 'foundAt' | 'status'>) => void;
  towns: string[];
  countryData: CountryData;
}

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200 bg-white/80" />
);

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
};

const ReportFoundItemModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Omit<FoundItemReport, 'id' | 'foundById' | 'foundAt' | 'status'>) => void;
    towns: string[];
}> = ({ isOpen, onClose, onSubmit, towns }) => {
    const [description, setDescription] = useState('');
    const [photo, setPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [location, setLocation] = useState(towns[0] || '');
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setPhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => setPhotoPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!description || !photo || !location) {
            setError("Please fill all fields and upload a photo.");
            return;
        }

        try {
            const photoUrl = await fileToBase64(photo);
            onSubmit({ description, photoUrl, foundAtLocation: location });
            // Reset and close
            setDescription('');
            setPhoto(null);
            setPhotoPreview(null);
            onClose();
        } catch (err) {
            setError("Could not process the image. Please try again.");
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <h3 className="font-bold text-lg mb-4 text-slate-800">Report a Found Item</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Item Description</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} required rows={3} className="w-full px-3 py-2 border rounded-md" placeholder="e.g., A black backpack containing books." />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Photo of Item</label>
                        <input type="file" accept="image/*" onChange={handleFileChange} required className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-light file:text-primary-text hover:file:bg-orange-200" />
                        {photoPreview && <img src={photoPreview} alt="Preview" className="mt-2 h-24 w-auto rounded" />}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Location Found</label>
                        <Select value={location} onChange={e => setLocation(e.target.value)}>
                            {towns.map(t => <option key={t} value={t}>{t}</option>)}
                        </Select>
                    </div>
                    {error && <p className="text-sm text-error">{error}</p>}
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300 transition">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-primary text-white font-semibold rounded-lg">Submit Report</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const ShipmentCard: React.FC<{ 
    shipment: Shipment; 
    score?: number; 
    onAccept?: (id: string) => void; 
    isAccepted?: boolean;
    distances: Record<string, Record<string, number>>;
}> = ({ shipment, score, onAccept, isAccepted, distances }) => {
    const [eta, setEta] = useState<string | null>(null);
    const driverPayout = shipment.packageDetails.price * (1 - PLATFORM_COMMISSION_RATE);

    useEffect(() => {
      let isMounted = true;
      getETA(shipment.origin, shipment.destination, distances).then(calculatedEta => {
        if(isMounted) setEta(calculatedEta);
      });
      return () => { isMounted = false; };
    }, [shipment.origin, shipment.destination, distances]);

    const isDisputed = shipment.status === ShipmentStatus.DISPUTE_RAISED;

    return (
    <div className={`bg-white/80 p-4 rounded-lg shadow-md border border-white/50 space-y-3 ${isDisputed ? 'ring-2 ring-warning' : ''}`}>
        <div className="flex justify-between items-start">
            <div>
                <p className="font-bold text-slate-800">{shipment.origin} &rarr; {shipment.destination}</p>
                <p className="text-xs text-slate-500 font-mono">{shipment.trackingId}</p>
            </div>
             <span className={`capitalize text-xs font-bold px-2 py-1 rounded-full ${shipment.urgency === Urgency.EXPRESS ? 'bg-error-light text-error-text' : 'bg-slate-200 text-slate-800'}`}>
                {shipment.urgency}
            </span>
        </div>
        <div className="text-sm text-slate-600">
          <p>To: <span className="font-medium">{shipment.receiver.name}</span></p>
          <p>Size: <span className="font-medium capitalize">{shipment.packageDetails.size}</span></p>
          {eta && <p>ETA: <span className="font-medium">{eta}</span></p>}
        </div>

        {score && (
          <div className="flex items-center space-x-2 pt-2">
            <p className="text-xs font-bold text-slate-500">MATCH</p>
            <div className="flex-grow bg-slate-200 rounded-full h-2.5">
              <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${score}%` }}></div>
            </div>
            <p className="text-sm font-bold">{score}%</p>
          </div>
        )}

        <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
            <div>
                <p className="text-sm text-slate-500">Payout</p>
                <p className="font-bold text-primary">UGX {driverPayout.toLocaleString()}</p>
            </div>
            {!isAccepted && onAccept && (
                <button 
                    // FIX: Pass shipment.trackingId to onAccept as required.
                    onClick={() => onAccept(shipment.trackingId)}
                    className="px-4 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-hover transition shadow-sm"
                >
                    Accept
                </button>
            )}
            {isAccepted && (
                 <div className="text-right">
                    <p className="text-sm text-slate-500">Status</p>
                    <p className={`font-bold ${isDisputed ? 'text-warning-text' : 'text-success-text'}`}>{shipment.status}</p>
                </div>
            )}
        </div>
    </div>
    )
};

// Custom hook to get the previous value of a prop or state
function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>();
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
}


const DriverDashboard: React.FC<DriverDashboardProps> = ({ availableShipments, myActiveShipments, allMyShipments, onAcceptShipment, onReportFound, towns, countryData }) => {
  const { t } = useLanguage();
  const [driverOrigin, setDriverOrigin] = useState(towns[0]);
  const [driverDestination, setDriverDestination] = useState(towns[2] || towns[1]);
  const [isFoundModalOpen, setIsFoundModalOpen] = useState(false);

  useEffect(() => {
    setDriverOrigin(towns[0]);
    setDriverDestination(towns[2] || towns[1]);
  }, [towns]);

  const matchedShipments = useMemo(() => {
    if (!driverOrigin || !driverDestination || driverOrigin === driverDestination) {
        return [];
    }

    return availableShipments
        .map(shipment => ({
            shipment,
            score: calculateMatchScoreForDriver(shipment, driverOrigin, driverDestination, countryData.routes),
        }))
        .filter(match => match.score > 20) // Only show shipments with a reasonable match score
        .sort((a, b) => b.score - a.score);

  }, [availableShipments, driverOrigin, driverDestination, countryData.routes]);

  const prevAvailableShipments = usePrevious(availableShipments);

  useEffect(() => {
      if (prevAvailableShipments && availableShipments.length > prevAvailableShipments.length) {
          const prevShipmentIds = new Set(prevAvailableShipments.map(s => s.trackingId));
          const newShipments = availableShipments.filter(s => !prevShipmentIds.has(s.trackingId));

          const matchedShipmentIds = new Set(matchedShipments.map(m => m.shipment.trackingId));
          
          newShipments.forEach(newShipment => {
              if (matchedShipmentIds.has(newShipment.trackingId)) {
                  notificationService.showNotification(
                      'New Shipment Available!',
                      { body: `A new package from ${newShipment.origin} to ${newShipment.destination} matches your route.` }
                  );
              }
          });
      }
  }, [availableShipments, matchedShipments, prevAvailableShipments]);

  return (
    <div className="space-y-8 animate-fade-in">
      <DriverWallet shipments={allMyShipments} />
      
      <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">{t('driverDashboard.foundItem')}</h2>
        <p className="text-sm text-slate-600 mb-4">{t('driverDashboard.foundItemPrompt')}</p>
        <button
            onClick={() => setIsFoundModalOpen(true)}
            className="w-full md:w-auto px-6 py-2 bg-secondary text-white font-semibold rounded-lg hover:bg-secondary-dark transition shadow-sm"
        >
            {t('driverDashboard.reportButton')}
        </button>
      </div>


      <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">{t('driverDashboard.driverHub')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">{t('driverDashboard.myOrigin')}</label>
                <Select value={driverOrigin} onChange={(e) => setDriverOrigin(e.target.value)}>
                    {towns.map(town => <option key={`origin-${town}`} value={town}>{town}</option>)}
                </Select>
            </div>
            <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">{t('driverDashboard.myDestination')}</label>
                <Select value={driverDestination} onChange={(e) => setDriverDestination(e.target.value)}>
                    {towns.map(town => <option key={`dest-${town}`} value={town}>{town}</option>)}
                </Select>
            </div>
        </div>
        <DriverLocationTracker />
      </div>

      <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">{t('driverDashboard.bestMatches')} ({matchedShipments.length})</h2>
        {matchedShipments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchedShipments.map(match => (
              <ShipmentCard key={match.shipment.trackingId} shipment={match.shipment} score={match.score} onAccept={onAcceptShipment} distances={countryData.distances} />
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-center py-4">{t('driverDashboard.noMatches')}</p>
        )}
      </div>

      <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">{t('driverDashboard.activeShipments')} ({myActiveShipments.length})</h2>
         {myActiveShipments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myActiveShipments.map(shipment => (
              <ShipmentCard key={shipment.trackingId} shipment={shipment} isAccepted distances={countryData.distances} />
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-center py-4">{t('driverDashboard.noActiveShipments')}</p>
        )}
      </div>
      
      <ReportFoundItemModal 
        isOpen={isFoundModalOpen}
        onClose={() => setIsFoundModalOpen(false)}
        onSubmit={onReportFound}
        towns={towns}
      />

       <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.4s ease-out forwards;
        }
    `}</style>
    </div>
  );
};

export default DriverDashboard;