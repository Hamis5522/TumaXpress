

import React, { useState, useMemo, useEffect } from 'react';
import { User, UserRole, Country, ServicePoint } from '../../types';
import { COUNTRY_DATA } from '../../data/countryData';

interface AdminLocationsProps {
    countryData: typeof COUNTRY_DATA;
    currentUser: User;
    onAddTown: (country: Country, townName: string) => void;
    onDeleteTown: (country: Country, townName: string) => void;
    onAddServicePoint: (servicePoint: Omit<ServicePoint, 'id'>) => void;
    onEditServicePoint: (updatedServicePoint: ServicePoint) => void;
    onDeleteServicePoint: (servicePointId: string, country: Country) => void;
}

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => <input {...props} className="w-full px-3 py-2 border rounded-md bg-white focus:ring-primary focus:border-primary" />;
const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => <select {...props} className="w-full px-3 py-2 border rounded-md bg-white focus:ring-primary focus:border-primary" />;
const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, ...props }) => <button {...props} className="px-4 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-hover transition disabled:bg-slate-400">{children}</button>;

const EditServicePointModal: React.FC<{
    servicePoint: ServicePoint;
    isOpen: boolean;
    onClose: () => void;
    onSave: (updatedServicePoint: ServicePoint) => void;
}> = ({ servicePoint, isOpen, onClose, onSave }) => {
    const [formData, setFormData] = useState(servicePoint);

    useEffect(() => {
        setFormData(servicePoint);
    }, [servicePoint]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg animate-fade-in-up">
                <h3 className="font-bold text-lg mb-4 text-slate-800">Edit Service Point</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Service Point Name</label>
                        <Input name="name" value={formData.name} onChange={handleChange} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Address</label>
                        <Input name="address" value={formData.address} onChange={handleChange} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Phone Number</label>
                        <Input name="phone" value={formData.phone} onChange={handleChange} required />
                    </div>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300 transition">Cancel</button>
                        <Button type="submit">Save Changes</Button>
                    </div>
                </form>
            </div>
             <style>{`
                @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
                @keyframes fade-in-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in-up { animation: fade-in-up 0.4s ease-out forwards; }
            `}</style>
        </div>
    );
};


const AdminLocations: React.FC<AdminLocationsProps> = ({ countryData, currentUser, onAddTown, onDeleteTown, onAddServicePoint, onEditServicePoint, onDeleteServicePoint }) => {
    const isSuperAdmin = currentUser.role === UserRole.SUPER_ADMIN;

    // State for Add Town form
    const [newTownName, setNewTownName] = useState('');
    const [selectedCountryForTown, setSelectedCountryForTown] = useState(Country.UGANDA);

    // State for Add Service Point form
    const [spName, setSpName] = useState('');
    const [spAddress, setSpAddress] = useState('');
    const [spPhone, setSpPhone] = useState('');
    const [selectedCountryForSP, setSelectedCountryForSP] = useState(currentUser.country);
    const [selectedTownForSP, setSelectedTownForSP] = useState('');

    // State for editing a service point
    const [editingServicePoint, setEditingServicePoint] = useState<ServicePoint | null>(null);

    const townsForSelectedCountry = useMemo(() => {
        return countryData[selectedCountryForSP]?.towns || [];
    }, [selectedCountryForSP, countryData]);
    
    useEffect(() => {
        if(townsForSelectedCountry.length > 0 && !townsForSelectedCountry.includes(selectedTownForSP)) {
            setSelectedTownForSP(townsForSelectedCountry[0]);
        }
    }, [townsForSelectedCountry, selectedTownForSP]);

    const handleAddTownSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTownName.trim()) return;
        onAddTown(selectedCountryForTown, newTownName.trim());
        setNewTownName('');
    };
    
    const handleDeleteTownClick = (country: Country, town: string) => {
        onDeleteTown(country, town);
    };

    const handleAddServicePointSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!spName.trim() || !spAddress.trim() || !spPhone.trim() || !selectedTownForSP) {
            alert("Please fill all service point details.");
            return;
        }
        onAddServicePoint({
            name: spName,
            address: spAddress,
            phone: spPhone,
            town: selectedTownForSP,
            country: selectedCountryForSP
        });
        setSpName('');
        setSpAddress('');
        setSpPhone('');
    };

    const handleDelete = (sp: ServicePoint) => {
        if (window.confirm(`Are you sure you want to delete the service point "${sp.name}"?`)) {
            onDeleteServicePoint(sp.id, sp.country);
        }
    };
    
    const handleSaveEdit = (updatedSP: ServicePoint) => {
        onEditServicePoint(updatedSP);
        setEditingServicePoint(null);
    };
    
    const servicePointsByCountry = useMemo(() => {
        if (isSuperAdmin) {
            return countryData[selectedCountryForSP].servicePoints;
        }
        return countryData[currentUser.country].servicePoints;
    }, [countryData, currentUser, selectedCountryForSP, isSuperAdmin]);

    const servicePointsGroupedByTown = useMemo(() => {
        return servicePointsByCountry.reduce((acc, sp) => {
            (acc[sp.town] = acc[sp.town] || []).push(sp);
            return acc;
        }, {} as Record<string, ServicePoint[]>);
    }, [servicePointsByCountry]);


    return (
        <div className="space-y-8">
            {isSuperAdmin && (
                <div className="bg-white p-6 rounded-lg shadow-sm border animate-fade-in-fast">
                    <h3 className="font-bold text-slate-700 mb-4 text-lg">Manage Towns</h3>
                    <form onSubmit={handleAddTownSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end p-4 border rounded-lg bg-orange-50 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Country</label>
                            <Select value={selectedCountryForTown} onChange={e => setSelectedCountryForTown(e.target.value as Country)}>
                                {Object.values(Country).map(c => <option key={c} value={c}>{c}</option>)}
                            </Select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">New Town Name</label>
                            <Input value={newTownName} onChange={e => setNewTownName(e.target.value)} placeholder="e.g., Mityana" />
                        </div>
                        <Button type="submit">Add Town</Button>
                    </form>

                    <div>
                        <h4 className="font-semibold text-slate-800 mb-2">Existing Towns in {selectedCountryForTown}</h4>
                         <div className="mt-4 max-h-60 overflow-y-auto space-y-2 p-2 bg-slate-50 rounded border">
                            {countryData[selectedCountryForTown]?.towns.map(town => (
                                <div key={town} className="flex justify-between items-center p-2 bg-white rounded border">
                                    <span className="font-medium text-slate-700">{town}</span>
                                    <button 
                                        onClick={() => handleDeleteTownClick(selectedCountryForTown, town)}
                                        className="p-1 text-error hover:bg-error-light rounded-full transition-colors"
                                        aria-label={`Delete ${town}`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            <div className="bg-white p-6 rounded-lg shadow-sm border animate-fade-in-fast">
                <h3 className="font-bold text-slate-700 mb-4 text-lg">Manage Service Points</h3>
                
                <form onSubmit={handleAddServicePointSubmit} className="p-4 border rounded-lg bg-orange-50 space-y-4 mb-6">
                    <h4 className="font-semibold text-slate-800">Add New Service Point</h4>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Country</label>
                            {isSuperAdmin ? (
                                <Select value={selectedCountryForSP} onChange={e => setSelectedCountryForSP(e.target.value as Country)}>
                                    {Object.values(Country).map(c => <option key={c} value={c}>{c}</option>)}
                                </Select>
                            ) : (
                                <p className="font-semibold p-2">{currentUser.country}</p>
                            )}
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Town</label>
                            <Select value={selectedTownForSP} onChange={e => setSelectedTownForSP(e.target.value)} disabled={townsForSelectedCountry.length === 0}>
                                {townsForSelectedCountry.map(t => <option key={t} value={t}>{t}</option>)}
                            </Select>
                        </div>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Service Point Name</label>
                            <Input value={spName} onChange={e => setSpName(e.target.value)} placeholder="e.g., TumaXpress Central Office" required />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Address</label>
                            <Input value={spAddress} onChange={e => setSpAddress(e.target.value)} placeholder="e.g., 123 Main Street" required />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Phone Number</label>
                            <Input value={spPhone} onChange={e => setSpPhone(e.target.value)} placeholder="e.g., 07XXXXXXXX" required />
                        </div>
                     </div>
                     <Button type="submit">Add Service Point</Button>
                </form>

                <div>
                     <h4 className="font-semibold text-slate-800 mb-2">Existing Service Points</h4>
                     {Object.keys(servicePointsGroupedByTown).length > 0 ? (
                        <div className="space-y-4">
                            {Object.entries(servicePointsGroupedByTown).map(([town, points]) => (
                                <div key={town}>
                                    <h5 className="font-bold text-primary border-b border-orange-200 pb-1 mb-2">{town}</h5>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {(points as ServicePoint[]).map(sp => (
                                            <div key={sp.id} className="bg-orange-50/50 p-3 rounded-md border text-sm flex flex-col justify-between">
                                                <div>
                                                    <p className="font-semibold text-slate-700">{sp.name}</p>
                                                    <p className="text-slate-600">{sp.address}</p>
                                                    <p className="text-slate-600 font-medium">{sp.phone}</p>
                                                </div>
                                                {isSuperAdmin && (
                                                    <div className="mt-2 pt-2 border-t border-orange-200 flex justify-end items-center space-x-2">
                                                        <button onClick={() => setEditingServicePoint(sp)} className="p-1 text-accent hover:bg-accent-light rounded-full transition-colors" aria-label="Edit">
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                        </button>
                                                        <button onClick={() => handleDelete(sp)} className="p-1 text-error hover:bg-error-light rounded-full transition-colors" aria-label="Delete">
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-500 text-center py-4">No service points have been added for {isSuperAdmin ? selectedCountryForSP : currentUser.country} yet.</p>
                    )}
                </div>
            </div>
            
            {editingServicePoint && (
                <EditServicePointModal 
                    isOpen={!!editingServicePoint}
                    servicePoint={editingServicePoint}
                    onClose={() => setEditingServicePoint(null)}
                    onSave={handleSaveEdit}
                />
            )}
        </div>
    );
};

export default AdminLocations;