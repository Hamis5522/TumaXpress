
import React, { useState, useMemo, useEffect } from 'react';
import { User, UserRole, Country } from '../../types';
import { COUNTRY_DATA } from '../../data/countryData';

interface AdminUsersProps {
    users: User[];
    onCreateUser: (user: Omit<User, 'id'>) => void;
    onUpdateUserVerification: (userId: string, isVerified: boolean) => void;
    countryData: typeof COUNTRY_DATA;
    currentUser: User;
}

const AdminUsers: React.FC<AdminUsersProps> = ({ users, onCreateUser, onUpdateUserVerification, countryData, currentUser }) => {
    const isSuperAdmin = currentUser.role === UserRole.SUPER_ADMIN;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [newUserPassword, setNewUserPassword] = useState('');
    const [showForm, setShowForm] = useState(false);

    // State for filters
    const [roleFilter, setRoleFilter] = useState<UserRole | 'ALL'>('ALL');
    const [countryFilter, setCountryFilter] = useState<Country | 'ALL'>('ALL');

    // State for the new user being created
    // Country Admins can only create Support Agents for their assigned country.
    const [newUserRole, setNewUserRole] = useState<UserRole>(isSuperAdmin ? UserRole.ADMIN : UserRole.SUPPORT_AGENT);
    const [newUserCountry, setNewUserCountry] = useState<Country>(currentUser.country);
    
    const townsForSelectedCountry = useMemo(() => {
        return countryData[newUserCountry]?.towns || [];
    }, [newUserCountry, countryData]);
    
    const [assignedTown, setAssignedTown] = useState(townsForSelectedCountry[0] || '');

    // When country or available towns change, reset the assigned town
    useEffect(() => {
        if (townsForSelectedCountry.length > 0) {
            setAssignedTown(townsForSelectedCountry[0]);
        } else {
            setAssignedTown('');
        }
    }, [townsForSelectedCountry]);

    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
            // Country filter is only applied if the current user is a super admin.
            // Other admins see pre-filtered lists.
            const matchesCountry = !isSuperAdmin || countryFilter === 'ALL' || user.country === countryFilter;
            return matchesRole && matchesCountry;
        });
    }, [users, roleFilter, countryFilter, isSuperAdmin]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        onCreateUser({
            name,
            email,
            phone,
            password: newUserPassword,
            role: newUserRole,
            assignedTown: newUserRole === UserRole.SUPPORT_AGENT ? assignedTown : undefined,
            isVerified: true, // Admin-created users are pre-verified
            country: isSuperAdmin ? newUserCountry : currentUser.country,
        });

        alert(`User account for ${email} created successfully! Please share the credentials securely.`);

        // Reset form
        setName('');
        setEmail('');
        setPhone('');
        setNewUserPassword('');
        setShowForm(false);
    };
    
    const getButtonText = () => {
        if (showForm) return 'Cancel';
        return '+ New User';
    }
    
    const availableRolesForCreation = isSuperAdmin
        ? [UserRole.ADMIN, UserRole.SUPPORT_AGENT]
        : [UserRole.SUPPORT_AGENT];

    const availableRolesForFilter = isSuperAdmin 
        ? Object.values(UserRole) 
        : [UserRole.SENDER, UserRole.DRIVER, UserRole.SUPPORT_AGENT];


    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-700">User Management</h3>
                <button 
                    onClick={() => setShowForm(!showForm)}
                    className="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-hover transition"
                >
                    {getButtonText()}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="p-4 border rounded-lg bg-orange-50 space-y-4 animate-fade-in-fast">
                     <h4 className="font-semibold text-slate-800">Create New User Account</h4>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Full Name</label>
                        <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full px-3 py-2 border rounded-md" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Email Address</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-3 py-2 border rounded-md" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Phone Number</label>
                        <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required className="w-full px-3 py-2 border rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-1">Password</label>
                        <input type="password" value={newUserPassword} onChange={e => setNewUserPassword(e.target.value)} required className="w-full px-3 py-2 border rounded-md" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Role</label>
                            {isSuperAdmin ? (
                               <select value={newUserRole} onChange={e => setNewUserRole(e.target.value as UserRole)} className="w-full px-3 py-2 border rounded-md bg-white">
                                   {availableRolesForCreation.map(role => <option key={role} value={role}>{role}</option>)}
                               </select>
                            ) : (
                                <p className="w-full px-3 py-2 border rounded-md bg-orange-100 text-slate-500">{UserRole.SUPPORT_AGENT}</p>
                            )}
                       </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Country</label>
                            {isSuperAdmin ? (
                                 <select value={newUserCountry} onChange={e => setNewUserCountry(e.target.value as Country)} className="w-full px-3 py-2 border rounded-md bg-white">
                                    {Object.values(Country).map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            ) : (
                                <p className="w-full px-3 py-2 border rounded-md bg-orange-100 text-slate-500">{currentUser.country}</p>
                            )}
                        </div>
                    </div>
                    {newUserRole === UserRole.SUPPORT_AGENT && (
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Assigned Office (Town)</label>
                            <select value={assignedTown} onChange={e => setAssignedTown(e.target.value)} className="w-full px-3 py-2 border rounded-md bg-white" required>
                                {townsForSelectedCountry.map(town => <option key={town} value={town}>{town}</option>)}
                            </select>
                        </div>
                    )}
                    <button type="submit" className="px-4 py-2 bg-success text-white font-semibold rounded-lg">Create Account</button>
                </form>
            )}

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
                <select
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value as UserRole | 'ALL')}
                    className="w-full md:w-1/2 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary bg-white"
                >
                    <option value="ALL">All Roles</option>
                    {availableRolesForFilter.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                {isSuperAdmin && (
                    <select
                        value={countryFilter}
                        onChange={e => setCountryFilter(e.target.value as Country | 'ALL')}
                        className="w-full md:w-1/2 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-primary bg-white"
                    >
                        <option value="ALL">All Countries</option>
                        {Object.values(Country).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                )}
            </div>

            {/* User List */}
            <div className="overflow-x-auto">
                 <table className="min-w-full bg-white text-sm">
                    <thead className="bg-orange-50">
                        <tr>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Name</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Contact</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Role</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Country</th>
                            <th className="py-3 px-4 text-left font-medium text-slate-600">Status</th>
                            {isSuperAdmin && <th className="py-3 px-4 text-left font-medium text-slate-600">Actions</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {filteredUsers.map(user => (
                            <tr key={user.id}>
                                <td className="py-3 px-4 font-medium">{user.name}</td>
                                <td className="py-3 px-4 text-slate-600">
                                    <div>{user.email}</div>
                                    <div className="text-xs text-slate-400">{user.phone}</div>
                                </td>
                                <td className="py-3 px-4 text-slate-600">{user.role}{user.assignedTown ? ` (${user.assignedTown})` : ''}</td>
                                <td className="py-3 px-4 text-slate-600">{user.country}</td>
                                <td className="py-3 px-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.isVerified ? 'bg-success-light text-success-text' : 'bg-error-light text-error-text'}`}>
                                        {user.isVerified ? 'Active' : 'Access Revoked'}
                                    </span>
                                </td>
                                {isSuperAdmin && (
                                    <td className="py-3 px-4">
                                        {user.isVerified ? (
                                            <button
                                                onClick={() => onUpdateUserVerification(user.id, false)}
                                                disabled={user.id === currentUser.id}
                                                className="px-2 py-1 text-xs bg-error text-white rounded hover:bg-error/90 disabled:bg-slate-300 disabled:cursor-not-allowed"
                                            >
                                                Revoke Access
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => onUpdateUserVerification(user.id, true)}
                                                className="px-2 py-1 text-xs bg-success text-white rounded hover:bg-success/90"
                                            >
                                                Grant Access
                                            </button>
                                        )}
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredUsers.length === 0 && <p className="text-center py-8 text-slate-500">No users match your criteria.</p>}
            </div>
        </div>
    );
};

export default AdminUsers;
