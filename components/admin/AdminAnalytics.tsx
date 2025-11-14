import React, { useMemo } from 'react';
import { Shipment, Driver, User, Country, ShipmentStatus, PaymentStatus, UserRole } from '../../types';
import { COUNTRY_DATA } from '../../data/countryData';

interface AdminAnalyticsProps {
    shipments: Shipment[];
    drivers: Driver[];
    users: User[];
    countryData: typeof COUNTRY_DATA;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; }> = ({ title, value, icon }) => (
    <div className="bg-white p-5 rounded-lg shadow-sm border flex items-center space-x-4">
        <div className="bg-orange-100 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <h3 className="text-sm font-medium text-slate-500 uppercase">{title}</h3>
            <p className="text-2xl font-bold text-slate-800">{value}</p>
        </div>
    </div>
);

const ChartCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="font-bold text-slate-700 mb-4">{title}</h3>
        <div>{children}</div>
    </div>
);

const BarChart: React.FC<{ data: { label: string; value: number }[]; unit?: string }> = ({ data, unit = '' }) => {
    const maxValue = Math.max(1, ...data.map(d => d.value));
    return (
        <div className="space-y-2">
            {data.map(item => (
                <div key={item.label} className="flex items-center">
                    <span className="text-sm font-medium text-slate-600 w-24 truncate">{item.label}</span>
                    <div className="flex-1 bg-orange-100 rounded-full h-6">
                        <div
                            className="bg-primary h-6 rounded-full flex items-center justify-end px-2"
                            style={{ width: `${(item.value / maxValue) * 100}%` }}
                        >
                           <span className="text-xs font-bold text-white">{item.value.toLocaleString()}{unit}</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

const StatusDistributionChart: React.FC<{ data: Record<string, number>; total: number }> = ({ data, total }) => {
    const statusColors: Record<ShipmentStatus, string> = {
        [ShipmentStatus.DELIVERED]: 'bg-success',
        [ShipmentStatus.DISPUTE_RAISED]: 'bg-warning',
        [ShipmentStatus.IN_TRANSIT]: 'bg-accent',
        [ShipmentStatus.AWAITING_DROPOFF]: 'bg-orange-400',
        [ShipmentStatus.ACCEPTED_BY_DRIVER]: 'bg-blue-400',
        [ShipmentStatus.READY_FOR_PICKUP]: 'bg-indigo-400',
        [ShipmentStatus.DISPUTE_RESOLVED]: 'bg-slate-500',
        [ShipmentStatus.CANCELED]: 'bg-slate-400',
    };

    // FIX: Sort numeric values correctly by casting them to Number, preventing type errors.
    const sortedData = Object.entries(data).sort((a, b) => Number(b[1]) - Number(a[1]));

    return (
        <div className="space-y-4">
            <div className="w-full bg-slate-200 rounded-full h-8 flex overflow-hidden">
                {sortedData.map(([status, count]) => (
                    // FIX: Explicitly cast `count` to Number for calculations to prevent type errors.
                    <div
                        key={status}
                        className={`${statusColors[status as ShipmentStatus] || 'bg-slate-300'}`}
                        // FIX: Handle division by zero.
                        style={{ width: `${total > 0 ? (Number(count) / total) * 100 : 0}%` }}
                        title={`${status}: ${count} (${total > 0 ? ((Number(count) / total) * 100).toFixed(1) : '0.0'}%)`}
                    />
                ))}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2">
                {sortedData.map(([status, count]) => (
                     <div key={status} className="flex items-center text-sm">
                        <span className={`w-3 h-3 rounded-full mr-2 ${statusColors[status as ShipmentStatus] || 'bg-slate-300'}`}></span>
                        <span className="font-medium text-slate-700">{status}:</span>
                        <span className="ml-auto text-slate-500">{count}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};


const AdminAnalytics: React.FC<AdminAnalyticsProps> = ({ shipments, drivers, users, countryData }) => {
    
    const analyticsData = useMemo(() => {
        const shipmentsByCountry = shipments.reduce((acc, s) => {
            acc[s.country] = (acc[s.country] || 0) + 1;
            return acc;
        }, {} as Record<Country, number>);

        const revenueByCountry = shipments.reduce((acc, s) => {
            if (s.paymentStatus !== PaymentStatus.REFUNDED) {
                acc[s.country] = (acc[s.country] || 0) + s.packageDetails.price;
            }
            return acc;
        }, {} as Record<Country, number>);

        const deliveredShipments = shipments.filter(s => s.status === ShipmentStatus.DELIVERED);
        const totalDeliveryHours = deliveredShipments.reduce((sum, s) => {
            const creation = new Date(s.createdAt).getTime();
            // Simulate delivery time: add random 12 to 96 hours
            const delivery = creation + (12 + Math.random() * 84) * 60 * 60 * 1000;
            const hours = (delivery - creation) / (1000 * 60 * 60);
            return sum + hours;
        }, 0);
        const avgDeliveryTimeHours = deliveredShipments.length > 0 ? totalDeliveryHours / deliveredShipments.length : 0;

        const statusDistribution = shipments.reduce((acc, s) => {
            acc[s.status] = (acc[s.status] || 0) + 1;
            return acc;
        }, {} as Record<ShipmentStatus, number>);
        
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const newDrivers = drivers.filter(d => new Date(d.createdAt) > thirtyDaysAgo).length;
        
        const totalSenders = users.filter(u => u.role === UserRole.SENDER).length;

        return {
            shipmentsByCountry,
            revenueByCountry,
            avgDeliveryTimeHours,
            statusDistribution,
            newDriversLast30Days: newDrivers,
            totalSenders,
            totalShipments: shipments.length,
        };
    }, [shipments, drivers, users]);

    const barChartData = Object.entries(analyticsData.shipmentsByCountry)
        .map(([label, value]) => ({ label, value }))
        // FIX: Explicitly cast `value` to Number to ensure correct numeric sorting.
        .sort((a,b) => Number(b.value) - Number(a.value));
    
    const revenueChartData = Object.entries(analyticsData.revenueByCountry)
        .map(([label, value]) => ({ label, value }))
        // FIX: Explicitly cast `value` to Number to ensure correct numeric sorting.
        .sort((a,b) => Number(b.value) - Number(a.value));

    // FIX: Calculate dispute rate safely, avoiding division by zero.
    const disputeRate = analyticsData.totalShipments > 0
        ? ((analyticsData.statusDistribution[ShipmentStatus.DISPUTE_RAISED] || 0) / analyticsData.totalShipments * 100)
        : 0;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Avg. Delivery Time" 
                    value={`${analyticsData.avgDeliveryTimeHours.toFixed(1)} hrs`}
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                />
                 <StatCard 
                    title="New Drivers (30d)" 
                    value={analyticsData.newDriversLast30Days}
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>}
                />
                 <StatCard 
                    title="Total Senders" 
                    value={analyticsData.totalSenders}
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
                />
                 <StatCard 
                    title="Dispute Rate" 
                    value={`${disputeRate.toFixed(2)}%`}
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Shipments by Country">
                    <BarChart data={barChartData} />
                </ChartCard>
                 <ChartCard title="Revenue by Country">
                    <BarChart data={revenueChartData} unit=" UGX" />
                </ChartCard>
                <ChartCard title="Shipment Status Distribution">
                    <StatusDistributionChart data={analyticsData.statusDistribution} total={analyticsData.totalShipments} />
                </ChartCard>
            </div>
        </div>
    );
};

export default AdminAnalytics;
