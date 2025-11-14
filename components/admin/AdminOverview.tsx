import React from 'react';
import { Shipment, Driver, ShipmentStatus, PaymentStatus } from '../../types';

interface AdminOverviewProps {
  shipments: Shipment[];
  drivers: Driver[];
}

const StatCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-sm font-medium text-slate-500 uppercase">{title}</h3>
        <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
    </div>
);


const AdminOverview: React.FC<AdminOverviewProps> = ({ shipments, drivers }) => {
    const totalRevenue = shipments
        .filter(s => s.paymentStatus !== PaymentStatus.REFUNDED)
        .reduce((sum, s) => sum + s.packageDetails.price, 0);
    
    const activeDisputes = shipments.filter(s => s.status === ShipmentStatus.DISPUTE_RAISED).length;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Shipments" value={shipments.length} color="text-primary" />
                <StatCard title="Total Revenue" value={`UGX ${totalRevenue.toLocaleString()}`} color="text-success" />
                <StatCard title="Active Disputes" value={activeDisputes} color="text-warning" />
                <StatCard title="Verified Drivers" value={drivers.length} color="text-accent" />
            </div>
        </div>
    );
};

export default AdminOverview;