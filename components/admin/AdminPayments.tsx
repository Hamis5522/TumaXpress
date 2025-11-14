import React from 'react';
import { Shipment, PaymentStatus } from '../../types';
import { exportToCsv } from '../../services/csvService';

interface AdminPaymentsProps {
    shipments: Shipment[];
}

const AdminPayments: React.FC<AdminPaymentsProps> = ({ shipments }) => {

    const handleExport = () => {
        const dataToExport = shipments.map(s => ({
            trackingId: s.trackingId,
            date: s.createdAt,
            amount: s.packageDetails.price,
            paymentStatus: s.paymentStatus,
            shipmentStatus: s.status,
            sender: s.sender.name,
            receiver: s.receiver.name,
        }));
        exportToCsv(`tumaxpress-payments-${new Date().toISOString().split('T')[0]}.csv`, dataToExport);
    }

    const getStatusColor = (status: PaymentStatus) => {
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
            <div className="flex justify-end mb-4">
                <button onClick={handleExport} className="px-4 py-2 bg-secondary text-white font-semibold rounded-lg hover:bg-secondary-dark transition shadow-sm text-sm">
                    Export to CSV
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white text-sm">
                    <thead className="bg-orange-50">
                        <tr>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Tracking ID</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Amount</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Payment Status</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Shipment Status</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {shipments.map(shipment => (
                            <tr key={shipment.trackingId}>
                                <td className="py-3 px-4 font-mono text-primary">{shipment.trackingId}</td>
                                <td className="py-3 px-4 font-medium">UGX {shipment.packageDetails.price.toLocaleString()}</td>
                                <td className="py-3 px-4">
                                     <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(shipment.paymentStatus)}`}>
                                        {shipment.paymentStatus}
                                    </span>
                                </td>
                                <td className="py-3 px-4 text-slate-600">{shipment.status}</td>
                                <td className="py-3 px-4 text-slate-500">{shipment.createdAt.toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {shipments.length === 0 && <p className="text-center py-8 text-slate-500">No transactions yet.</p>}
            </div>
        </div>
    );
};

export default AdminPayments;