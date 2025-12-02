import React, { useState, useMemo } from 'react';
import { Shipment, ShipmentStatus, PaymentStatus, User, UserRole, PackageCategory } from '../../types';
import { exportToCsv } from '../../services/csvService';

interface AdminShipmentHistoryProps {
    shipments: Shipment[];
    currentUser: User;
}

const AdminShipmentHistory: React.FC<AdminShipmentHistoryProps> = ({ shipments, currentUser }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'ALL'>('ALL');
    const [categoryFilter, setCategoryFilter] = useState<PackageCategory | 'ALL'>('ALL');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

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
            const matchesCategory = categoryFilter === 'ALL' || s.packageDetails.category === categoryFilter;
            
            const matchesDate = (() => {
                if (!startDate && !endDate) return true;
                const shipmentDate = s.createdAt;
                // Start date check (from the beginning of the day)
                if (startDate) {
                    const start = new Date(startDate);
                    start.setHours(0, 0, 0, 0);
                    if (start > shipmentDate) return false;
                }
                // End date check (until the end of the day)
                if (endDate) {
                    const end = new Date(endDate);
                    end.setHours(23, 59, 59, 999);
                    if (end < shipmentDate) return false;
                }
                return true;
            })();

            return matchesSearch && matchesStatus && matchesCategory && matchesDate;
        });
    }, [shipments, searchTerm, statusFilter, categoryFilter, startDate, endDate, currentUser]);
    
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
            exportToCsv(`tumaxpress-shipment-history-${new Date().toISOString().split('T')[0]}.csv`, dataToExport);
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
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary"
                    />
                     <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value as ShipmentStatus | 'ALL')}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary"
                    >
                        <option value="ALL">All Statuses</option>
                        {Object.values(ShipmentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <select
                        value={categoryFilter}
                        onChange={e => setCategoryFilter(e.target.value as PackageCategory | 'ALL')}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary"
                    >
                        <option value="ALL">All Categories</option>
                        {Object.values(PackageCategory).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <input
                        type="date"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary text-slate-500"
                        aria-label="Start Date"
                    />
                    <input
                        type="date"
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary text-slate-500"
                        aria-label="End Date"
                    />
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
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredShipments.length === 0 && <p className="text-center py-8 text-slate-500">No shipments match your criteria.</p>}
            </div>
        </div>
    );
};

export default AdminShipmentHistory;