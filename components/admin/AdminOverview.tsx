
import React, { useMemo } from 'react';
import { Shipment, ShipmentStatus, PaymentStatus, User, UserRole } from '../../types';
import { PLATFORM_COMMISSION_RATE } from '../../constants';

interface AdminOverviewProps {
  shipments: Shipment[];
  currentUser: User;
}

const StatCard: React.FC<{ title: string; value: string | number; color: string }> = ({ title, value, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-sm font-medium text-slate-500 uppercase">{title}</h3>
        <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
    </div>
);


const AdminOverview: React.FC<AdminOverviewProps> = ({ shipments, currentUser }) => {
    const totalRevenue = shipments
        .filter(s => s.paymentStatus !== PaymentStatus.REFUNDED)
        .reduce((sum, s) => sum + s.packageDetails.price, 0);
    
    const activeDisputes = shipments.filter(s => s.status === ShipmentStatus.DISPUTE_RAISED).length;

    const isSuperAdmin = currentUser.role === UserRole.SUPER_ADMIN;

    const platformCommission = useMemo(() => {
        if (!isSuperAdmin) return 0;
        
        // Commission is calculated on successfully delivered shipments,
        // which is the point at which revenue is considered earned in this app.
        const successfulShipments = shipments.filter(
            s => s.status === ShipmentStatus.DELIVERED
        );
        
        const successfulRevenue = successfulShipments.reduce(
            (sum, s) => sum + s.packageDetails.price, 0
        );
        
        // The platform takes a 20% commission.
        return successfulRevenue * PLATFORM_COMMISSION_RATE;
    }, [shipments, isSuperAdmin]);


    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Shipments" value={shipments.length} color="text-primary" />
                <StatCard title="Total Revenue" value={`UGX ${totalRevenue.toLocaleString()}`} color="text-success" />
                 {isSuperAdmin && (
                     <StatCard 
                        title="Platform Commission" 
                        value={`UGX ${platformCommission.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} 
                        color="text-green-700" 
                    />
                )}
                <StatCard title="Active Disputes" value={activeDisputes} color="text-warning" />
            </div>
        </div>
    );
};

export default AdminOverview;
