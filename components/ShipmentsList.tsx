import React from 'react';
import { Shipment, ShipmentStatus } from '../types';

interface ShipmentsListProps {
  title: string;
  shipments: Shipment[];
  emptyStateContent: React.ReactNode;
}

const getStatusColor = (status: ShipmentStatus) => {
    switch(status) {
        case ShipmentStatus.DELIVERED: return 'bg-success-light text-success-text';
        case ShipmentStatus.DISPUTE_RAISED: return 'bg-warning-light text-warning-text';
        case ShipmentStatus.IN_TRANSIT: return 'bg-accent-light text-accent-text';
        case ShipmentStatus.CANCELED: return 'bg-slate-200 text-slate-800';
        default: return 'bg-orange-100 text-slate-800';
    }
};

const ShipmentListItem: React.FC<{shipment: Shipment}> = ({ shipment }) => {
    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border space-y-2">
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-bold text-slate-800">{shipment.origin} &rarr; {shipment.destination}</p>
                    <p className="text-xs text-slate-500 font-mono">{shipment.trackingId}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(shipment.status)}`}>
                    {shipment.status}
                </span>
            </div>
            <div className="text-sm text-slate-500 border-t pt-2">
                Created on: {new Date(shipment.createdAt).toLocaleDateString()}
            </div>
        </div>
    );
};

const ShipmentsList: React.FC<ShipmentsListProps> = ({ title, shipments, emptyStateContent }) => {
  return (
    <div className="animate-fade-in">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">{title}</h1>
        {shipments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {shipments.map(s => <ShipmentListItem key={s.trackingId} shipment={s} />)}
            </div>
        ) : (
            emptyStateContent
        )}
    </div>
  );
};

export default ShipmentsList;
