import React, { useState, useMemo } from 'react';
import { Shipment, ShipmentStatus, PaymentStatus, VehicleType, User, UserRole, PackageCategory } from '../../types';
import { exportToCsv } from '../../services/csvService';

interface AdminShipmentsProps {
    shipments: Shipment[];
    currentUser: User;
    onCancelShipment: (trackingId: string) => void;
}

const AdminShipments: React.FC<AdminShipmentsProps> = ({ shipments, currentUser, onCancelShipment }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'ALL'>('ALL');
    const [paymentStatusFilter, setPaymentStatusFilter] = useState<PaymentStatus | 'ALL'>('ALL');
    const [vehicleTypeFilter, setVehicleTypeFilter] = useState<VehicleType | 'ALL'>('ALL');
    const [categoryFilter, setCategoryFilter] = useState<PackageCategory | 'ALL'>('ALL');

    const filteredShipments = useMemo(() => {
        const isSupportAgent = currentUser.role === UserRole.SUPPORT_AGENT;
        const agentTown = currentUser.assignedTown;

        return shipments.filter(s => {
            if (isSupportAgent && agentTown) {
                if (s.origin !== agentTown && s.destination !== agentTown) {
                    return false;
                }
            }
            
            const term = searchTerm.toLowerCase();
            const matchesSearch = !term ||
                s.trackingId.toLowerCase().includes(term) ||
                s.sender.name.toLowerCase().includes(term) ||
                s.receiver.name.toLowerCase().includes(term) ||
                s.origin.toLowerCase().includes(term) ||
                s.destination.toLowerCase().includes(term);

            const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
            const matchesPaymentStatus = paymentStatusFilter === 'ALL' || s.paymentStatus === paymentStatusFilter;
            const matchesVehicleType = vehicleTypeFilter === 'ALL' || s.vehicleType === vehicleTypeFilter;
            const matchesCategory = categoryFilter === 'ALL' || s.packageDetails.category === categoryFilter;

            return matchesSearch && matchesStatus && matchesPaymentStatus && matchesVehicleType && matchesCategory;
        });
    }, [shipments, searchTerm, statusFilter, paymentStatusFilter, vehicleTypeFilter, categoryFilter, currentUser]);
    
    const handleExport = () => {
        const dataToExport = filteredShipments.map(s => ({
            trackingId: s.trackingId,
            createdAt: s.createdAt.toLocaleString(),
            origin: s.origin,
            destination: s.destination,
            shipmentStatus: s.status,
            paymentStatus: s.paymentStatus,
            vehicleType: s.vehicleType || 'N/A',
            price: s.packageDetails.price,
            senderName: s.sender.name,
            senderPhone: s.sender.phone,
            receiverName: s.receiver.name,
            receiverPhone: s.receiver.phone,
            packageCategory: s.packageDetails.category,
            packageDescription: s.packageDetails.description,
            packageSize: s.packageDetails.size,
            isFragile: s.packageDetails.isFragile,
        }));
    
        if (dataToExport.length > 0) {
            exportToCsv(`tumaxpress-shipments-${new Date().toISOString().split('T')[0]}.csv`, dataToExport);
        } else {
            alert("No data to export based on the current filters.");
        }
    };


    const getShipmentStatusColor = (status: ShipmentStatus) => {
        switch(status) {
            case ShipmentStatus.DELIVERED: return 'bg-success-light text-success-text';
            case ShipmentStatus.DISPUTE_RAISED: return 'bg-warning-light text-warning-text';
            case ShipmentStatus.IN_TRANSIT: return 'bg-accent-light text-accent-text';
            case ShipmentStatus.CANCELED: return 'bg-slate-200 text-slate-800';
            default: return 'bg-orange-100 text-slate-800';
        }
    }
    
    const getPaymentStatusColor = (status: PaymentStatus) => {
        switch(status) {
            case PaymentStatus.RELEASED:
            case PaymentStatus.ESCROW:
                return 'bg-success-light text-success-text';
            case PaymentStatus.DISPUTED:
                return 'bg-warning-light text-warning-text';
            case PaymentStatus.REFUNDED:
                return 'bg-orange-100 text-slate-800';
            case PaymentStatus.PENDING:
                return 'bg-accent-light text-accent-text';
            default: return 'bg-orange-100 text-slate-800';
        }
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full">
                    <input
                        type="text"
                        placeholder="Search by ID, Name, Route..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary"
                    />
                     <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value as ShipmentStatus | 'ALL')}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary"
                    >
                        <option value="ALL">All Shipment Statuses</option>
                        {Object.values(ShipmentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select
                        value={paymentStatusFilter}
                        onChange={e => setPaymentStatusFilter(e.target.value as PaymentStatus | 'ALL')}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary"
                    >
                        <option value="ALL">All Payment Statuses</option>
                        {Object.values(PaymentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select
                        value={vehicleTypeFilter}
                        onChange={e => setVehicleTypeFilter(e.target.value as VehicleType | 'ALL')}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary"
                    >
                        <option value="ALL">All Vehicle Types</option>
                        {Object.values(VehicleType).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select
                        value={categoryFilter}
                        onChange={e => setCategoryFilter(e.target.value as PackageCategory | 'ALL')}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary"
                    >
                        <option value="ALL">All Categories</option>
                        {Object.values(PackageCategory).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                 <button 
                    onClick={handleExport}
                    className="flex-shrink-0 px-4 py-2 bg-secondary text-white font-semibold rounded-lg hover:bg-secondary-dark transition shadow-sm text-sm"
                >
                    Export
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white text-sm">
                    <thead className="bg-orange-50">
                        <tr>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Tracking ID</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Route</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Shipment Status</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Payment Status</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Price</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Date</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {filteredShipments.map(shipment => (
                            <tr key={shipment.trackingId}>
                                <td className="py-3 px-4 font-mono text-primary">{shipment.trackingId}</td>
                                <td className="py-3 px-4">{shipment.origin} &rarr; {shipment.destination}</td>
                                <td className="py-3 px-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getShipmentStatusColor(shipment.status)}`}>
                                        {shipment.status}
                                    </span>
                                </td>
                                <td className="py-3 px-4">
                                     <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getPaymentStatusColor(shipment.paymentStatus)}`}>
                                        {shipment.paymentStatus}
                                    </span>
                                </td>
                                <td className="py-3 px-4 font-medium">UGX {shipment.packageDetails.price.toLocaleString()}</td>
                                <td className="py-3 px-4 text-slate-500">{shipment.createdAt.toLocaleDateString()}</td>
                                <td className="py-3 px-4">
                                    {shipment.status === ShipmentStatus.AWAITING_DROPOFF && (
                                        <button
                                            onClick={() => onCancelShipment(shipment.trackingId)}
                                            className="px-2 py-1 text-xs bg-error text-white rounded hover:bg-error/90 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredShipments.length === 0 && <p className="text-center py-8 text-slate-500">No shipments match your criteria.</p>}
            </div>
        </div>
    );
};

export default AdminShipments;