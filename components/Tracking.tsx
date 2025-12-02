
import React, { useState, useEffect } from 'react';
import { Shipment, ShipmentStatus, PaymentStatus, Urgency, User, UserRole, DeliveryType } from '../types';
import StatusTimeline from './StatusTimeline';
import { getEstimatedDeliveryTime } from '../services/etaService';
import DriverLocationTracker from './DriverLocationTracker';

interface TrackingProps {
  shipments: Shipment[];
  onRaiseDispute: (trackingId: string) => void;
  onReportLost: (trackingId: string) => void;
  distances: Record<string, Record<string, number>>;
  currentUser: User | null;
}

const Tracking: React.FC<TrackingProps> = ({ shipments, onRaiseDispute, onReportLost, distances, currentUser }) => {
  const [trackingId, setTrackingId] = useState('');
  const [foundShipment, setFoundShipment] = useState<Shipment | null>(null);
  const [error, setError] = useState('');
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [eta, setEta] = useState<string>('');


  // Sync local foundShipment with global shipments prop
  useEffect(() => {
    if (foundShipment) {
      const updatedShipment = shipments.find(s => s.trackingId === foundShipment.trackingId);
      if (updatedShipment && updatedShipment.status !== foundShipment.status) {
        setFoundShipment(updatedShipment);
      }
    }
  }, [shipments, foundShipment]);

  // Fetch ETA when shipment is found or its status changes
  useEffect(() => {
    if (foundShipment) {
      setEta('Calculating...'); // Set initial state
      const fetchEta = async () => {
        const estimatedTime = await getEstimatedDeliveryTime(foundShipment, distances);
        setEta(estimatedTime);
      };
      fetchEta();
    }
  }, [foundShipment, distances]);

  const handleReportLost = () => {
    if(foundShipment && window.confirm("Are you sure you want to report this package as lost? Our team will begin an investigation immediately.")) {
        onReportLost(foundShipment.trackingId);
    }
  }


  const handleTrack = () => {
    setError('');
    setFoundShipment(null);
    setIsDetailsVisible(false);
    if (!trackingId.trim()) {
      setError('Please enter a tracking ID.');
      return;
    }
    const shipment = shipments.find(s => s.trackingId.toLowerCase() === trackingId.toLowerCase());
    if (shipment) {
      setFoundShipment(shipment);
    } else {
      setError('No shipment found with that ID. Please check the ID and try again.');
    }
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleTrack();
    }
  };

  const shipmentStatusColors: Record<ShipmentStatus, string> = {
    [ShipmentStatus.DELIVERED]: 'bg-success-light text-success-text',
    [ShipmentStatus.DISPUTE_RAISED]: 'bg-warning-light text-warning-text',
    [ShipmentStatus.LOST]: 'bg-error-light text-error-text',
    [ShipmentStatus.DISPUTE_RESOLVED]: 'bg-primary-light text-primary-text',
    [ShipmentStatus.CANCELED]: 'bg-slate-200 text-slate-800',
    [ShipmentStatus.AWAITING_DROPOFF]: 'bg-orange-100 text-slate-800',
    [ShipmentStatus.PROCESSING]: 'bg-blue-100 text-blue-800',
    [ShipmentStatus.IN_TRANSIT]: 'bg-accent-light text-accent-text',
    [ShipmentStatus.READY_FOR_PICKUP]: 'bg-indigo-100 text-indigo-800',
  };

  const paymentStatusColors: Record<PaymentStatus, string> = {
    [PaymentStatus.PENDING]: 'bg-warning-light text-warning-text',
    [PaymentStatus.ESCROW]: 'bg-success-light text-success-text',
    [PaymentStatus.RELEASED]: 'bg-success-light text-success-text',
    [PaymentStatus.DISPUTED]: 'bg-error-light text-error-text',
    [PaymentStatus.REFUNDED]: 'bg-slate-200 text-slate-800',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4">
        <input
          type="text"
          placeholder="Enter Tracking ID (e.g., TMAX-XXXXXX)"
          value={trackingId}
          onChange={(e) => setTrackingId(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-grow px-4 py-3 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
        />
        <button 
            onClick={handleTrack}
            className="px-6 py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary-hover transition shadow-sm"
        >
            Track Shipment
        </button>
      </div>

      {error && <p className="text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">{error}</p>}

      {foundShipment && (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200 animate-fade-in-up space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-100 pb-4">
            <div>
                <h3 className="text-2xl font-bold text-slate-800">{foundShipment.trackingId}</h3>
                <p className="text-slate-500 text-sm mt-1">{foundShipment.origin} &rarr; {foundShipment.destination}</p>
            </div>
            <div className="mt-2 md:mt-0 flex flex-col items-end space-y-2">
                 <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Shipment Status</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${shipmentStatusColors[foundShipment.status]}`}>
                        {foundShipment.status}
                    </span>
                 </div>
                 <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Payment Status</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${paymentStatusColors[foundShipment.paymentStatus]}`}>
                        {foundShipment.paymentStatus}
                    </span>
                 </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <StatusTimeline currentStatus={foundShipment.status} />
            
            <div className="space-y-6">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h4 className="font-bold text-blue-900 mb-2">Estimated Delivery</h4>
                    <p className="text-3xl font-extrabold text-blue-700">{eta}</p>
                </div>

                {foundShipment.status === ShipmentStatus.IN_TRANSIT && (
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                        <h4 className="font-bold text-orange-900 mb-2">Live Shipment Location</h4>
                        <DriverLocationTracker />
                    </div>
                )}
            </div>
          </div>
          
          <div className="pt-4 border-t border-slate-100">
            <button 
                onClick={() => setIsDetailsVisible(!isDetailsVisible)}
                className="flex items-center text-primary font-semibold hover:text-primary-hover transition"
            >
                <span>{isDetailsVisible ? 'Hide' : 'Show'} Full Package Information</span>
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ml-1 transform transition-transform ${isDetailsVisible ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            
            {isDetailsVisible && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in text-sm text-slate-600 bg-slate-50 p-4 rounded-lg">
                    <div className="col-span-1 md:col-span-2 border-b border-slate-200 pb-4 mb-2 flex justify-between items-center">
                        <h4 className="font-bold text-slate-800">Delivery Receipt</h4>
                        <button onClick={() => window.print()} className="text-xs bg-white border border-slate-300 px-2 py-1 rounded hover:bg-slate-100">Print</button>
                    </div>
                    
                    <div>
                        <p className="font-bold text-slate-800 mb-1">Route</p>
                        <p>{foundShipment.origin} to {foundShipment.destination}</p>
                        
                        <p className="font-bold text-slate-800 mt-3 mb-1">Date Created</p>
                        <p>{new Date(foundShipment.createdAt).toLocaleString()}</p>

                        <p className="font-bold text-slate-800 mt-3 mb-1">Service</p>
                        <p className="capitalize">{foundShipment.urgency} Delivery</p>
                        
                        {foundShipment.vehicleType && (
                            <>
                                <p className="font-bold text-slate-800 mt-3 mb-1">Vehicle Type</p>
                                <p>{foundShipment.vehicleType}</p>
                            </>
                        )}
                        
                        <p className="font-bold text-slate-800 mt-3 mb-1">Delivery Method</p>
                        <p>{foundShipment.deliveryType}</p>
                        {foundShipment.deliveryType === DeliveryType.HOME_DELIVERY && foundShipment.receiver.address && (
                            <p className="text-xs italic mt-1">{foundShipment.receiver.address.street}, {foundShipment.receiver.address.details}</p>
                        )}
                    </div>

                    <div>
                        <p className="font-bold text-slate-800 mb-1">Sender</p>
                        <p>{foundShipment.sender.name} ({foundShipment.sender.phone})</p>

                        <p className="font-bold text-slate-800 mt-3 mb-1">Receiver</p>
                        <p>{foundShipment.receiver.name} ({foundShipment.receiver.phone})</p>

                        <p className="font-bold text-slate-800 mt-3 mb-1">Package Info</p>
                        <p>
                            Size: <span className="capitalize">{foundShipment.packageDetails.size}</span><br/>
                            Fragile: {foundShipment.packageDetails.isFragile ? 'Yes' : 'No'}<br/>
                            Category: {foundShipment.packageDetails.category}
                        </p>
                        <p className="text-xs mt-1 italic">"{foundShipment.packageDetails.description}"</p>
                        <p className="text-xs mt-1 text-primary">Packaging Suggestion: {foundShipment.packageDetails.packagingSuggestion}</p>

                        <p className="font-bold text-slate-800 mt-3 mb-1">Total Price</p>
                        <p>UGX {foundShipment.packageDetails.price.toLocaleString()}</p>
                    </div>
                    
                    <div className="col-span-1 md:col-span-2 mt-4 text-center">
                        <div className="inline-block bg-white p-2 border border-slate-300">
                            {/* Barcode simulation */}
                            <div className="h-12 w-48 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')] bg-repeat-x" style={{ backgroundSize: '4px 100%', background: 'repeating-linear-gradient(90deg, #000 0, #000 2px, #fff 2px, #fff 4px)'}}></div>
                            <p className="text-xs font-mono mt-1">{foundShipment.trackingId}</p>
                        </div>
                        <p className="text-xs text-slate-400 mt-2">Thank you for choosing TumaXpress!</p>
                    </div>
                </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4 pt-4 border-t border-slate-100">
             {foundShipment.status === ShipmentStatus.DELIVERED && (
                <div className="w-full sm:w-auto text-center sm:text-right">
                    <p className="text-sm text-slate-600 mb-2">Is there something wrong with your delivery?</p>
                    <button 
                        onClick={() => onRaiseDispute(foundShipment.trackingId)}
                        className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300 transition text-sm"
                    >
                        Report an Issue
                    </button>
                </div>
             )}
             {/* Report Lost Button - Available if shipment is delayed or in transit for too long */}
             {[ShipmentStatus.IN_TRANSIT, ShipmentStatus.PROCESSING].includes(foundShipment.status) && (
                 <div className="w-full sm:w-auto text-center sm:text-right">
                    <p className="text-sm text-slate-600 mb-2">Package delayed or can't be found?</p>
                    <button 
                        onClick={handleReportLost}
                        className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300 transition text-sm"
                    >
                        Report Package as Lost
                    </button>
                </div>
             )}
          </div>
          
          {foundShipment.status === ShipmentStatus.LOST && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mt-4">
                  <div className="flex">
                      <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                      </div>
                      <div className="ml-3">
                          <p className="text-sm text-red-700">
                              This package is reported as lost.
                          </p>
                          <p className="text-xs text-red-600 mt-1">
                              Our support team is investigating and will contact you shortly.
                          </p>
                      </div>
                  </div>
              </div>
          )}

          {foundShipment.status === ShipmentStatus.DISPUTE_RAISED && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-4">
                  <div className="flex">
                      <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                      </div>
                      <div className="ml-3">
                          <p className="text-sm text-yellow-700">
                              Your dispute is under review.
                          </p>
                          <p className="text-xs text-yellow-600 mt-1">
                              Our support team will contact you on the registered phone number shortly.
                          </p>
                      </div>
                  </div>
              </div>
          )}
        </div>
      )}
      
      <style>{`
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.5s ease-out forwards;
        }
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in {
            animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Tracking;
