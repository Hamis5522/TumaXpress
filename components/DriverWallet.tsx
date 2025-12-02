
import React from 'react';
import { Shipment, ShipmentStatus, PaymentStatus } from '../types';
import { PLATFORM_COMMISSION_RATE } from '../constants';

interface DriverWalletProps {
  shipments: Shipment[];
}

const DriverWallet: React.FC<DriverWalletProps> = ({ shipments }) => {
  const driverPayoutRate = 1 - PLATFORM_COMMISSION_RATE;

  const isPending = (s: Shipment) => [ShipmentStatus.PROCESSING, ShipmentStatus.IN_TRANSIT, ShipmentStatus.READY_FOR_PICKUP].includes(s.status);
  const isAvailable = (s: Shipment) => s.status === ShipmentStatus.DELIVERED && s.paymentStatus !== PaymentStatus.DISPUTED;
  const isHeld = (s: Shipment) => s.paymentStatus === PaymentStatus.DISPUTED;

  const pendingBalance = shipments
    .filter(isPending)
    .reduce((sum, s) => sum + (s.packageDetails.price * driverPayoutRate), 0);

  const availableBalance = shipments
    .filter(isAvailable)
    .reduce((sum, s) => sum + (s.packageDetails.price * driverPayoutRate), 0);

  const heldBalance = shipments
    .filter(isHeld)
    .reduce((sum, s) => sum + (s.packageDetails.price * driverPayoutRate), 0);
    
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const earnedShipments = shipments.filter(
    (s) => s.status === ShipmentStatus.DELIVERED
  );

  const monthlyEarnings = earnedShipments
    .filter(s => {
        const shipmentDate = new Date(s.createdAt);
        return shipmentDate.getMonth() === currentMonth && shipmentDate.getFullYear() === currentYear;
    })
    .reduce((sum, s) => sum + (s.packageDetails.price * driverPayoutRate), 0);

  const yearlyEarnings = earnedShipments
    .filter(s => new Date(s.createdAt).getFullYear() === currentYear)
    .reduce((sum, s) => sum + (s.packageDetails.price * driverPayoutRate), 0);
  
  const handlePayout = () => {
    alert(`Payout requested for UGX ${availableBalance.toLocaleString()}. Funds will be sent to your registered Mobile Money account within 24 hours.`);
  };

  return (
    <div className="bg-white/60 backdrop-blur-md border border-white/30 p-6 rounded-xl shadow-lg">
      <h2 className="text-xl font-bold text-slate-700 border-b border-slate-200 pb-3 mb-6">My Wallet</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Available for Payout */}
        <div className="bg-success-light/60 p-4 rounded-lg border border-success/20 text-center">
            <p className="text-sm font-semibold text-success-text">Available for Payout</p>
            <p className="text-3xl font-extrabold text-green-900 mt-1">UGX {availableBalance.toLocaleString()}</p>
            <button 
                onClick={handlePayout}
                disabled={availableBalance === 0}
                className="mt-3 w-full px-4 py-2 bg-success text-white text-sm font-semibold rounded-lg hover:bg-success/90 disabled:bg-success/50 transition shadow-sm"
            >
                Request Payout
            </button>
        </div>

        {/* Pending Balance */}
        <div className="bg-accent-light/60 p-4 rounded-lg border border-accent/20 text-center">
            <p className="text-sm font-semibold text-accent-text">Pending Balance</p>
            <p className="text-3xl font-extrabold text-blue-900 mt-1">UGX {pendingBalance.toLocaleString()}</p>
            <p className="text-xs text-accent-text mt-3">From your active, in-transit shipments.</p>
        </div>

        {/* Held due to Dispute */}
        <div className="bg-warning-light/60 p-4 rounded-lg border border-warning/20 text-center">
            <p className="text-sm font-semibold text-warning-text">On Hold</p>
            <p className="text-3xl font-extrabold text-amber-900 mt-1">UGX {heldBalance.toLocaleString()}</p>
             <p className="text-xs text-warning-text mt-3">Funds from disputed shipments.</p>
        </div>
      </div>
      
      <div className="mt-6 pt-4 border-t border-slate-200">
        <h3 className="text-base font-bold text-slate-600 mb-3">Earnings Summary</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-orange-100 p-4 rounded-lg">
                <p className="text-sm font-semibold text-primary-text uppercase tracking-wide">This Month</p>
                <p className="text-2xl font-extrabold text-slate-800 mt-1">UGX {monthlyEarnings.toLocaleString()}</p>
            </div>
            <div className="bg-orange-100 p-4 rounded-lg">
                <p className="text-sm font-semibold text-primary-text uppercase tracking-wide">This Year</p>
                <p className="text-2xl font-extrabold text-slate-800 mt-1">UGX {yearlyEarnings.toLocaleString()}</p>
            </div>
        </div>
      </div>

      <div className="mt-4 text-xs text-slate-500 bg-orange-100 p-3 rounded-lg">
        <strong>How payouts work:</strong> Funds from completed deliveries are held for a 24-hour security review period before becoming available for payout. Payouts are processed to your registered mobile money account.
      </div>
    </div>
  );
};

export default DriverWallet;