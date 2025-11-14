
import React, { useState, useEffect } from 'react';
import { Shipment, ShipmentStatus, PaymentStatus, Urgency, User, UserRole, DeliveryType } from '../types';
import StatusTimeline from './StatusTimeline';
import { getEstimatedDeliveryTime } from '../services/etaService';

interface TrackingProps {
  shipments: Shipment[];
  onRaiseDispute: (trackingId: string) => void;
  distances: Record<string, Record<string, number>>;
  currentUser: User | null;
}

const Tracking: React.FC<TrackingProps> = ({ shipments, onRaiseDispute, distances, currentUser }) => {
  const [trackingId, setTrackingId] = useState('');
  const [foundShipment, setFoundShipment] = useState<Shipment | null>(null);
  const [error, setError] = useState('');
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [eta, setEta] = useState<string>('');


  // Simulate status updates for demo purposes
  useEffect(() => {
    if (foundShipment && foundShipment.status !== ShipmentStatus.DELIVERED && foundShipment.status !== ShipmentStatus.DISPUTE_RAISED && foundShipment.status !== ShipmentStatus.CANCELED) {
      const statuses = [
        ShipmentStatus.AWAITING_DROPOFF,
        ShipmentStatus.ACCEPTED_BY_DRIVER,
        ShipmentStatus.IN_TRANSIT,
        ShipmentStatus.READY_FOR_PICKUP,
        ShipmentStatus.DELIVERED,
      ];
      let currentStatusIndex = statuses.indexOf(foundShipment.status);
      
      const interval = setInterval(() => {
        currentStatusIndex++;
        if (currentStatusIndex < statuses.length) {
          const newStatus = statuses[currentStatusIndex];
          setFoundShipment(prev => prev ? { ...prev, status: newStatus } : null);
        } else {
          clearInterval(interval);
        }
      }, 5000); // Update every 5 seconds

      return () => clearInterval(interval);
    }
  }, [foundShipment]);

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
    [ShipmentStatus.DISPUTE_RESOLVED]: 'bg-orange-100 text-slate-800',
    [ShipmentStatus.IN_TRANSIT]: 'bg-accent-light text-accent-text',
    [ShipmentStatus.AWAITING_DROPOFF]: 'bg-orange-100 text-slate-800',
    [ShipmentStatus.ACCEPTED_BY_DRIVER]: 'bg-blue-100 text-blue-800',
    [ShipmentStatus.READY_FOR_PICKUP]: 'bg-indigo-100 text-indigo-800',
    [ShipmentStatus.CANCELED]: 'bg-slate-200 text-slate-800',
  };

  const paymentStatusColors: Record<PaymentStatus, string> = {
    [PaymentStatus.ESCROW]: 'bg-success-light text-success-text',
    [PaymentStatus.RELEASED]: 'bg-success-light text-success-text',
    [PaymentStatus.DISPUTED]: 'bg-warning-light text-warning-text',
    [PaymentStatus.REFUNDED]: 'bg-orange-100 text-slate-800',
    [PaymentStatus.PENDING]: 'bg-accent-light text-accent-text',
  };
  
  const canSeeSensitiveDetails = currentUser && foundShipment && (
    foundShipment.senderId === currentUser.id ||
    [UserRole.SUPPORT_AGENT, UserRole.ADMIN, UserRole.SUPER_ADMIN].includes(currentUser.role)
  );


  return (
    <div>
      <div className="no-print">
        <div className="relative">
          <input
            type="text"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter Tracking ID (e.g., TMAX-XXXXXX)"
            className="w-full px-4 py-3 pr-12 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition duration-200 shadow-sm"
            aria-label="Tracking ID Input"
          />
          <button
            onClick={handleTrack}
            className="absolute inset-y-0 right-0 flex items-center justify-center w-12 h-full text-slate-500 hover:text-primary transition-colors group"
            aria-label="Track Shipment"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
        {error && <p className="text-error text-sm mt-3 font-medium">{error}</p>}
      </div>
      
      {foundShipment && (
        <div className="mt-8 border-t border-slate-200 pt-6 animate-fade-in">
            <div className="bg-slate-50 p-5 rounded-xl shadow-md border border-slate-200 space-y-4 mb-8 no-print">
                {/* Header */}
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-2xl font-bold text-slate-800">{foundShipment.origin} &rarr; {foundShipment.destination}</p>
                        <p className="text-xs text-slate-500 font-mono mt-1">{foundShipment.trackingId}</p>
                    </div>
                    <span className={`capitalize text-xs font-bold px-2 py-1 rounded-full ${foundShipment.urgency === Urgency.EXPRESS ? 'bg-error-light text-error-text' : 'bg-orange-200 text-slate-800'}`}>
                        {foundShipment.urgency}
                    </span>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-x-6 gap-y-4 pt-4 border-t border-slate-200">
                    <div>
                        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Shipment Status</h3>
                        <p className="mt-1">
                            <span 
                                key={foundShipment.status}
                                className={`px-2.5 py-1 rounded-full text-xs font-semibold animate-fade-in-fast ${shipmentStatusColors[foundShipment.status] || 'bg-orange-100 text-slate-800'}`}>
                                {foundShipment.status}
                            </span>
                        </p>
                    </div>
                    <div>
                        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Payment Status</h3>
                        <p className="mt-1">
                             <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${paymentStatusColors[foundShipment.paymentStatus] || 'bg-orange-100 text-slate-800'}`}>
                                {foundShipment.paymentStatus}
                            </span>
                        </p>
                    </div>
                    <div className="col-span-2">
                        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Estimated Delivery</h3>
                        <p className="text-lg font-bold text-primary animate-fade-in-fast">{eta}</p>
                    </div>
                </div>
            </div>

            <div className="my-6">
                <button 
                    onClick={() => setIsDetailsVisible(!isDetailsVisible)}
                    className="w-full text-left flex justify-between items-center px-4 py-3 bg-orange-100 hover:bg-orange-200 rounded-lg transition no-print"
                >
                    <span className="font-semibold text-slate-700">Full Package Information</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-slate-500 transition-transform ${isDetailsVisible ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
                {isDetailsVisible && (
                    <div className="mt-2 animate-fade-in-fast">
                        <div className="printable-section p-5 bg-white border border-slate-200 rounded-lg">
                            {/* Header for both screen and print */}
                            <div className="print-header flex justify-between items-start pb-4 border-b-2 border-slate-800">
                                <div>
                                    <div className="flex items-center space-x-2">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                        </svg>
                                        <div>
                                            <span className="font-display text-2xl font-extrabold text-slate-800">TumaXpress</span>
                                            <p className="text-slate-500 text-[10px] tracking-wider font-bold -mt-1">Fast | Safe | Affordable</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <h4 className="font-bold text-xl text-slate-800">Delivery Receipt</h4>
                                    <p className="text-sm text-slate-500">{new Date().toLocaleString()}</p>
                                    <button onClick={() => window.print()} className="no-print mt-2 px-4 py-2 bg-orange-200 text-slate-700 text-sm font-semibold rounded-lg hover:bg-orange-300 transition flex items-center space-x-2 ml-auto">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm2-9V5a2 2 0 012-2h2a2 2 0 012 2v3m-4 7v4" /></svg>
                                        <span>Print</span>
                                    </button>
                                </div>
                            </div>

                            {/* Tracking ID Section */}
                            <div className="text-center my-6">
                                <p className="text-sm font-semibold text-slate-500 uppercase">Tracking ID</p>
                                <p className="text-3xl font-bold text-primary tracking-widest font-mono my-2">{foundShipment.trackingId}</p>
                                {/* Simulated Barcode */}
                                <div className="print-barcode flex justify-center items-center h-12 space-x-px" aria-label="A simulated barcode">
                                    {[4, 2, 6, 2, 4, 3, 5, 2, 1, 4, 2, 6, 3, 2, 4, 2, 5, 1, 3, 6, 2, 4, 2, 6, 3, 5, 1, 4, 2, 3, 5, 1, 6, 2, 4].map((width, index) => (
                                        <div key={index} className="bg-slate-800" style={{ width: `${width}px`, height: '100%' }}></div>
                                    ))}
                                </div>
                            </div>

                            {/* Main Details Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm py-4 border-y border-slate-200">
                                <div>
                                    <p className="font-semibold text-slate-500">Route</p>
                                    <p className="text-slate-800 font-bold">{foundShipment.origin} &rarr; {foundShipment.destination}</p>
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-500">Date Created</p>
                                    <p className="text-slate-800 font-medium">{new Date(foundShipment.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-500">Service</p>
                                    <p className="text-slate-800 font-medium">{foundShipment.urgency}</p>
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-500">Vehicle Type</p>
                                    <p className="text-slate-800 font-medium">{foundShipment.vehicleType || 'N/A'}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="font-semibold text-slate-500">Delivery Method</p>
                                    <p className="text-slate-800 font-medium">{foundShipment.deliveryType}</p>
                                </div>
                            </div>
                            
                            {/* Sender / Receiver */}
                            {canSeeSensitiveDetails && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm py-4 border-b border-slate-200">
                                    <div>
                                        <p className="font-semibold text-slate-500 uppercase mb-1">Sender</p>
                                        <p className="text-slate-800 font-medium">{foundShipment.sender.name}</p>
                                        <p className="text-slate-800">{foundShipment.sender.phone}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-500 uppercase mb-1">Receiver</p>
                                        <p className="text-slate-800 font-medium">{foundShipment.receiver.name}</p>
                                        <p className="text-slate-800">{foundShipment.receiver.phone}</p>
                                        {foundShipment.deliveryType === DeliveryType.HOME_DELIVERY && foundShipment.receiver.address && (
                                            <address className="text-slate-800 not-italic mt-1">
                                                {foundShipment.receiver.address.street}
                                                <br/>
                                                {foundShipment.receiver.address.details}
                                            </address>
                                        )}
                                    </div>
                                </div>
                            )}
                            
                            {/* Package Details */}
                            <div className="py-4 space-y-4 text-sm">
                                <p className="font-semibold text-slate-500 uppercase mb-2">Package Information</p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="col-span-full">
                                        <p className="font-semibold text-slate-500">Description</p>
                                        <p className="text-slate-800 font-medium">{foundShipment.packageDetails.description}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-500">Size</p>
                                        <p className="text-slate-800 font-medium capitalize">{foundShipment.packageDetails.size}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-500">Fragile</p>
                                        <p className="text-slate-800 font-medium">{foundShipment.packageDetails.isFragile ? 'Yes' : 'No'}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-500">Category</p>
                                        <p className="text-slate-800 font-medium">{foundShipment.packageDetails.category}</p>
                                    </div>
                                </div>
                                <div className="pt-3 border-t">
                                    <p className="font-semibold text-slate-500">Packaging Suggestion</p>
                                    <p className="text-slate-800 font-medium">{foundShipment.packageDetails.packagingSuggestion}</p>
                                </div>
                                <div className="pt-3 text-right">
                                    <p className="font-semibold text-slate-500">Total Price</p>
                                    <p className="text-slate-800 font-bold text-xl">UGX {foundShipment.packageDetails.price.toLocaleString()}</p>
                                </div>
                            </div>

                            {/* Footer for print */}
                            <div className="print-footer text-center pt-6 mt-6 border-t border-dashed">
                                <p className="text-sm text-slate-600">Thank you for choosing TumaXpress!</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>


            <div className="no-print">
              <StatusTimeline currentStatus={foundShipment.status} />
            </div>

            <div className="no-print">
              {foundShipment.status === ShipmentStatus.DELIVERED && (
                  <div className="mt-8 text-center border-t border-slate-200 pt-6">
                      <p className="text-slate-600 mb-3">Is there something wrong with your delivery?</p>
                      <button 
                          onClick={() => onRaiseDispute(foundShipment.trackingId)}
                          className="px-4 py-2 bg-warning-light text-warning-text text-sm font-semibold rounded-lg border border-warning/30 hover:bg-warning/20 transition"
                      >
                          Report an Issue
                      </button>
                  </div>
              )}
              {foundShipment.status === ShipmentStatus.DISPUTE_RAISED && (
                  <div className="mt-8 text-center bg-warning-light/60 p-4 rounded-lg border border-warning/20">
                      <p className="font-semibold text-warning-text">Your dispute is under review.</p>
                      <p className="text-sm text-warning-text mt-1">Our support team will contact you on the registered phone number shortly.</p>
                  </div>
              )}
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
        @keyframes fade-in-fast {
            from { opacity: 0; transform: scale(0.98); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-fast {
            animation: fade-in-fast 0.3s ease-out forwards;
        }
        @media print {
            body {
                background-color: #fff;
            }
            body * {
                visibility: hidden;
            }
            .printable-section, .printable-section * {
                visibility: visible;
            }
            .printable-section {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                height: auto;
                margin: 0;
                padding: 40px;
                background: white;
                border: none;
                box-shadow: none;
                border-radius: 0;
            }
            .no-print {
                display: none !important;
            }
        }
    `}</style>
    </div>
  );
};

export default Tracking;
