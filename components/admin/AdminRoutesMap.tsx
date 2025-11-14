
import React, { useMemo, useState } from 'react';
import { Shipment, Country, UserRole, User } from '../../types';
import { COUNTRY_DATA } from '../../data/countryData';

interface AdminRoutesMapProps {
    shipments: Shipment[];
    towns: string[];
    coords: Record<string, { x: number; y: number }>;
    countryData: typeof COUNTRY_DATA;
    currentUser: User;
}

const AdminRoutesMap: React.FC<AdminRoutesMapProps> = ({ shipments, towns, coords, countryData, currentUser }) => {
    const isSuperAdmin = currentUser.role === UserRole.SUPER_ADMIN;
    const [selectedCountry, setSelectedCountry] = useState<Country>(Country.UGANDA); // Only used by super admin

    const { townsForMap, coordsForMap, shipmentsForMap } = useMemo(() => {
        if (isSuperAdmin) {
            const countryInfo = countryData[selectedCountry];
            return {
                townsForMap: countryInfo?.towns || [],
                coordsForMap: countryInfo?.coords || {},
                shipmentsForMap: shipments.filter(s => s.country === selectedCountry),
            };
        }
        return {
            townsForMap: towns,
            coordsForMap: coords,
            shipmentsForMap: shipments,
        };
    }, [isSuperAdmin, selectedCountry, countryData, shipments, towns, coords]);

    const routeCounts: Record<string, number> = useMemo(() => {
        const counts: Record<string, number> = {};
        shipmentsForMap.forEach(s => {
            const routeKey = [s.origin, s.destination].sort().join('-');
            counts[routeKey] = (counts[routeKey] || 0) + 1;
        });
        return counts;
    }, [shipmentsForMap]);

    const maxCount = Math.max(1, ...Object.values(routeCounts));

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border">
            {isSuperAdmin && (
                <div className="mb-4 max-w-sm">
                    <label htmlFor="country-select" className="block text-sm font-medium text-slate-700 mb-1">Displaying Heatmap for</label>
                    <select
                        id="country-select"
                        value={selectedCountry}
                        onChange={(e) => setSelectedCountry(e.target.value as Country)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary bg-white"
                    >
                        {Object.values(Country).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            )}
            <p className="text-sm text-slate-600 mb-4">This map visualizes shipment density between major towns. Brighter, thicker lines indicate more popular routes.</p>
            <div className="relative w-full" style={{ paddingBottom: '60%' /* Aspect ratio for the map */ }}>
                <svg viewBox="0 0 1000 600" className="absolute top-0 left-0 w-full h-full">
                    {/* Render routes */}
                    {Object.entries(routeCounts).map(([key, count]) => {
                        const [townA, townB] = key.split('-');
                        const posA = coordsForMap[townA];
                        const posB = coordsForMap[townB];

                        if (!posA || !posB) return null;
                        
                        const opacity = 0.2 + (count / maxCount) * 0.8;
                        const strokeWidth = 1 + (count / maxCount) * 8;

                        return (
                            <line
                                key={key}
                                x1={posA.x} y1={posA.y}
                                x2={posB.x} y2={posB.y}
                                stroke="url(#lineGradient)"
                                strokeWidth={strokeWidth}
                                strokeOpacity={opacity}
                                strokeLinecap="round"
                            />
                        );
                    })}
                    
                     {/* Render town labels */}
                    {townsForMap.map(town => {
                        const pos = coordsForMap[town];
                        if (!pos) return null;
                        return (
                             <g key={town} transform={`translate(${pos.x}, ${pos.y})`}>
                                <circle cx="0" cy="0" r="5" fill="#3B82F6" />
                                <text x="8" y="4" fontSize="12" fill="#334155">{town}</text>
                            </g>
                        );
                    })}

                    <defs>
                        <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" style={{ stopColor: '#3B82F6', stopOpacity: 1 }} />
                            <stop offset="100%" style={{ stopColor: '#10B981', stopOpacity: 1 }} />
                        </linearGradient>
                    </defs>
                </svg>
            </div>
        </div>
    );
};

export default AdminRoutesMap;
