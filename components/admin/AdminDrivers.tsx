import React from 'react';
import { Driver, DriverStatus, User, UserRole } from '../../types';

interface AdminDriversProps {
    drivers: Driver[];
    onStatusChange: (driverId: string, newStatus: DriverStatus) => void;
    currentUser: User;
}

const AdminDrivers: React.FC<AdminDriversProps> = ({ drivers, onStatusChange, currentUser }) => {

    const getStatusColor = (status: DriverStatus) => {
        switch(status) {
            case DriverStatus.VERIFIED: return 'bg-success-light text-success-text';
            case DriverStatus.PENDING: return 'bg-warning-light text-warning-text';
            case DriverStatus.PENDING_SUSPENSION: return 'bg-yellow-100 text-yellow-800';
            case DriverStatus.SUSPENDED: return 'bg-error-light text-error-text';
            default: return 'bg-orange-100 text-slate-800';
        }
    }
    
    const isSuperAdmin = currentUser.role === UserRole.SUPER_ADMIN;

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white text-sm">
                    <thead className="bg-orange-50">
                        <tr>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Name</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Contact</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Vehicle</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">ID Photo</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Driver Photo</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Status</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {drivers.map(driver => (
                            <tr key={driver.id}>
                                <td className="py-3 px-4 font-medium">{driver.name}</td>
                                <td className="py-3 px-4 text-slate-600">{driver.phone}</td>
                                <td className="py-3 px-4 text-slate-600">{driver.vehicleType} <span className="font-mono bg-slate-200 px-1 rounded">({driver.licensePlate})</span></td>
                                <td className="py-3 px-4">
                                    {driver.idPhotoUrl ? (
                                        <a href={driver.idPhotoUrl} target="_blank" rel="noopener noreferrer" className="hover:opacity-75 transition-opacity">
                                            <img src={driver.idPhotoUrl} alt="Driver ID" className="h-10 w-16 object-cover rounded shadow-sm" />
                                        </a>
                                    ) : 'N/A'}
                                </td>
                                <td className="py-3 px-4">
                                    {driver.driverPhotoUrl ? (
                                        <a href={driver.driverPhotoUrl} target="_blank" rel="noopener noreferrer" className="hover:opacity-75 transition-opacity">
                                            <img src={driver.driverPhotoUrl} alt={driver.name} className="h-10 w-10 object-cover rounded-full shadow-sm" />
                                        </a>
                                    ) : 'N/A'}
                                </td>
                                <td className="py-3 px-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(driver.status)}`}>
                                        {driver.status}
                                    </span>
                                </td>
                                <td className="py-3 px-4">
                                    <div className="flex items-center space-x-2">
                                        {/* Verification (Any Admin) */}
                                        {driver.status === DriverStatus.PENDING && (
                                            <button onClick={() => onStatusChange(driver.id, DriverStatus.VERIFIED)} className="px-2 py-1 text-xs bg-success text-white rounded hover:bg-success/90">Verify</button>
                                        )}
                                        
                                        {/* Suspension Request (Admin) / Direct Suspension (Super Admin) */}
                                        {driver.status === DriverStatus.VERIFIED && (
                                            isSuperAdmin ? (
                                                <button onClick={() => onStatusChange(driver.id, DriverStatus.SUSPENDED)} className="px-2 py-1 text-xs bg-error text-white rounded hover:bg-error/90">Suspend</button>
                                            ) : (
                                                <button onClick={() => onStatusChange(driver.id, DriverStatus.PENDING_SUSPENSION)} className="px-2 py-1 text-xs bg-warning text-white rounded hover:bg-warning/90">Request Suspension</button>
                                            )
                                        )}

                                        {/* Suspension Confirmation (Super Admin only) */}
                                        {driver.status === DriverStatus.PENDING_SUSPENSION && isSuperAdmin && (
                                            <>
                                                <button onClick={() => onStatusChange(driver.id, DriverStatus.SUSPENDED)} className="px-2 py-1 text-xs bg-error text-white rounded hover:bg-error/90">Confirm Suspend</button>
                                                <button onClick={() => onStatusChange(driver.id, DriverStatus.VERIFIED)} className="px-2 py-1 text-xs bg-slate-500 text-white rounded hover:bg-slate-600">Reject</button>
                                            </>
                                        )}

                                        {/* Un-suspension (Super Admin only) */}
                                        {driver.status === DriverStatus.SUSPENDED && isSuperAdmin && (
                                            <button onClick={() => onStatusChange(driver.id, DriverStatus.VERIFIED)} className="px-2 py-1 text-xs bg-slate-500 text-white rounded hover:bg-slate-600">Unsuspend</button>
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