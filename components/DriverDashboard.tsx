import React, { useState, useMemo, useEffect } from 'react';
import { Shipment, Urgency, ShipmentStatus, Country } from '../types';
import DriverLocationTracker from './DriverLocationTracker';
import { calculateMatchScoreForDriver } from '../services/matchingService';
import { getETA } from '../services/etaService';
import DriverWallet from './DriverWallet';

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
  towns: string[];
  countryData: CountryData;
}

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200 bg-white/80" />
);

const ShipmentCard: React.FC<{ 
    shipment: Shipment; 
    score?: number; 
    onAccept?: (id: string) => void; 
    isAccepted?: boolean;
    distances: Record<string, Record<string, number>>;
}> = ({ shipment, score, onAccept, isAccepted, distances }) => {
    const [eta, setEta] = useState<string | null>(null);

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
                <p className="font-bold text-primary">UGX {shipment.packageDetails.price.toLocaleString()}</p>
            </div>
            {!isAccepted && onAccept && (
                <button 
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


const DriverDashboard: React.FC<DriverDashboardProps> = ({ availableShipments, myActiveShipments, allMyShipments, onAcceptShipment, towns, countryData }) => {
  const [driverOrigin, setDriverOrigin] = useState(towns[0]);
  const [driverDestination, setDriverDestination] = useState(towns[2] || towns[1]);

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

  return (
    <div className="space-y-8 animate-fade-in">
      <DriverWallet shipments={allMyShipments} />

      <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">Driver Hub</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">My Origin</label>
                <Select value={driverOrigin} onChange={(e) => setDriverOrigin(e.target.value)}>
                    {towns.map(town => <option key={`origin-${town}`} value={town}>{town}</option>)}
                </Select>
            </div>
            <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">My Destination</label>
                <Select value={driverDestination} onChange={(e) => setDriverDestination(e.target.value)}>
                    {towns.map(town => <option key={`dest-${town}`} value={town}>{town}</option>)}
                </Select>
            </div>
        </div>
        <DriverLocationTracker />
      </div>

      <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">Best Matches For Your Route ({matchedShipments.length})</h2>
        {matchedShipments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchedShipments.map(match => (
              <ShipmentCard key={match.shipment.trackingId} shipment={match.shipment} score={match.score} onAccept={onAcceptShipment} distances={countryData.distances} />
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-center py-4">No available shipments match your current route. Try changing your route or check back soon!</p>
        )}
      </div>

      <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">My Active Shipments ({myActiveShipments.length})</h2>
         {myActiveShipments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myActiveShipments.map(shipment => (
              <ShipmentCard key={shipment.trackingId} shipment={shipment} isAccepted distances={countryData.distances} />
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-center py-4">You have no active shipments.</p>
        )}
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
    </div>
  );
};

export default DriverDashboard;