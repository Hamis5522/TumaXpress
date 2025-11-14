import React from 'react';
import { Driver, DriverStatus } from '../../types';

interface AdminDriversProps {
    drivers: Driver[];
    onStatusChange: (driverId: string, newStatus: DriverStatus) => void;
}

const AdminDrivers: React.FC<AdminDriversProps> = ({ drivers, onStatusChange }) => {

    const getStatusColor = (status: DriverStatus) => {
        switch(status) {
            case DriverStatus.VERIFIED: return 'bg-success-light text-success-text';
            case DriverStatus.PENDING: return 'bg-warning-light text-warning-text';
            case DriverStatus.SUSPENDED: return 'bg-error-light text-error-text';
            default: return 'bg-orange-100 text-slate-800';
        }
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white text-sm">
                    <thead className="bg-orange-50">
                        <tr>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Name</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Phone</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Vehicle</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Status</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {drivers.map(driver => (
                            <tr key={driver.id}>
                                <td className="py-3 px-4 font-medium">{driver.name}</td>
                                <td className="py-3 px-4 text-slate-600">{driver.phone}</td>
                                <td className="py-3 px-4 text-slate-600">{driver.vehicleType} ({driver.licensePlate})</td>
                                <td className="py-3 px-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(driver.status)}`}>
                                        {driver.status}
                                    </span>
                                </td>
                                <td className="py-3 px-4">
                                    <div className="flex items-center space-x-2">
                                        {driver.status !== DriverStatus.VERIFIED && (
                                            <button onClick={() => onStatusChange(driver.id, DriverStatus.VERIFIED)} className="px-2 py-1 text-xs bg-success text-white rounded hover:bg-success/90">Verify</button>
                                        )}
                                        {driver.status !== DriverStatus.SUSPENDED && (
                                            <button onClick={() => onStatusChange(driver.id, DriverStatus.SUSPENDED)} className="px-2 py-1 text-xs bg-error text-white rounded hover:bg-error/90">Suspend</button>
                                        )}
                                         {driver.status === DriverStatus.SUSPENDED && (
                                            <button onClick={() => onStatusChange(driver.id, DriverStatus.PENDING)} className="px-2 py-1 text-xs bg-slate-500 text-white rounded hover:bg-slate-600">Unsuspend</button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminDrivers;