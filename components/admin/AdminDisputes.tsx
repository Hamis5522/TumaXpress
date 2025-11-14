import React from 'react';
import { Shipment, ShipmentStatus, User, UserRole } from '../../types';

interface AdminDisputesProps {
    shipments: Shipment[];
    onResolve: (trackingId: string, resolution: 'SENDER' | 'DRIVER') => void;
    currentUser: User;
}

const AdminDisputes: React.FC<AdminDisputesProps> = ({ shipments, onResolve, currentUser }) => {
    const disputedShipments = shipments.filter(s => {
        const isDisputed = s.status === ShipmentStatus.DISPUTE_RAISED;
        if (!isDisputed) {
            return false;
        }

        if (currentUser.role === UserRole.SUPPORT_AGENT && currentUser.assignedTown) {
            return s.origin === currentUser.assignedTown || s.destination === currentUser.assignedTown;
        }

        return true;
    });

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
            {disputedShipments.length === 0 ? (
                 <p className="text-center py-8 text-slate-500">No active disputes for your location.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white text-sm">
                        <thead className="bg-orange-50">
                            <tr>
                                <th className="py-3 px-4 text-left font-medium text-slate-600">Tracking ID</th>
                                <th className="py-3 px-4 text-left font-medium text-slate-600">Route</th>
                                <th className="py-3 px-4 text-left font-medium text-slate-600">Amount</th>
                                <th className="py-3 px-4 text-left font-medium text-slate-600">Disputed On</th>
                                <th className="py-3 px-4 text-left font-medium text-slate-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {disputedShipments.map(shipment => (
                                <tr key={shipment.trackingId}>
                                    <td className="py-3 px-4 font-mono text-primary">{shipment.trackingId}</td>
                                    <td className="py-3 px-4">{shipment.origin} &rarr; {shipment.destination}</td>
                                    <td className="py-3 px-4 font-medium">UGX {shipment.packageDetails.price.toLocaleString()}</td>
                                    <td className="py-3 px-4 text-slate-500">{shipment.createdAt.toLocaleDateString()}</td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center space-x-2">
                                            <button onClick={() => onResolve(shipment.trackingId, 'SENDER')} className="px-2 py-1 text-xs bg-accent text-white rounded hover:bg-accent-hover">Resolve for Sender (Refund)</button>
                                            <button onClick={() => onResolve(shipment.trackingId, 'DRIVER')} className="px-2 py-1 text-xs bg-success text-white rounded hover:bg-success/90">Resolve for Driver (Release)</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminDisputes;