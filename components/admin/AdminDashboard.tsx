

import React, { useState } from 'react';
import { Shipment, Driver, LogEntry, AdminPage, UserRole, User } from '../../types';
import AdminOverview from './AdminOverview';
import AdminShipments from './AdminShipments';
import AdminDrivers from './AdminDrivers';
import AdminPayments from './AdminPayments';
import AdminDisputes from './AdminDisputes';
import AdminRoutesMap from './AdminRoutesMap';
import AdminLogs from './AdminLogs';
import AdminUsers from './AdminUsers';
import { COUNTRY_DATA } from '../../data/countryData';
import AdminShipmentHistory from './AdminShipmentHistory';
import AdminAnalytics from './AdminAnalytics';

interface AdminDashboardProps {
  shipments: Shipment[];
  drivers: Driver[];
  logs: LogEntry[];
  users: User[];
  onResolveDispute: (trackingId: string, resolution: 'SENDER' | 'DRIVER') => void;
  onDriverStatusChange: (driverId: string, newStatus: Driver['status']) => void;
  onCreateUser: (user: Omit<User, 'id'>) => void;
  onUpdateUserVerification: (userId: string, isVerified: boolean) => void;
  onCancelShipment: (trackingId: string) => void;
  currentUser: User;
  towns: string[];
  coords: Record<string, { x: number; y: number }>;
  countryData: typeof COUNTRY_DATA;
}

const AdminDashboard: React.FC<AdminDashboardProps> = (props) => {
  const [activePage, setActivePage] = useState<AdminPage>(
      props.currentUser.role === UserRole.SUPER_ADMIN ? AdminPage.OVERVIEW : AdminPage.SHIPMENTS
  );

  const getFilteredNavItems = (role: UserRole) => {
    const allPages = Object.values(AdminPage);
    switch (role) {
        case UserRole.SUPER_ADMIN:
            return allPages;
        case UserRole.ADMIN:
            return allPages.filter(page => ![AdminPage.OVERVIEW, AdminPage.LOGS, AdminPage.ANALYTICS].includes(page));
        case UserRole.SUPPORT_AGENT:
            const supportAgentPages = [
                AdminPage.SHIPMENTS,
                AdminPage.SHIPMENT_HISTORY,
                AdminPage.DISPUTES,
            ];
            return allPages.filter(page => supportAgentPages.includes(page));
        default:
            return [];
    }
  };
  
  const filteredNavItems = getFilteredNavItems(props.currentUser.role);


  const renderContent = () => {
    switch (activePage) {
      case AdminPage.OVERVIEW:
        return <AdminOverview shipments={props.shipments} drivers={props.drivers} />;
      case AdminPage.ANALYTICS:
        return <AdminAnalytics shipments={props.shipments} drivers={props.drivers} users={props.users} countryData={props.countryData} />;
      case AdminPage.SHIPMENTS:
        return <AdminShipments shipments={props.shipments} currentUser={props.currentUser} onCancelShipment={props.onCancelShipment} />;
      case AdminPage.SHIPMENT_HISTORY:
        return <AdminShipmentHistory shipments={props.shipments} currentUser={props.currentUser} />;
      case AdminPage.DRIVERS:
        return <AdminDrivers drivers={props.drivers} onStatusChange={props.onDriverStatusChange} />;
      case AdminPage.USERS:
        return <AdminUsers users={props.users} onCreateUser={props.onCreateUser} onUpdateUserVerification={props.onUpdateUserVerification} countryData={props.countryData} currentUser={props.currentUser} />;
      case AdminPage.PAYMENTS:
        return <AdminPayments shipments={props.shipments} />;
      case AdminPage.DISPUTES:
        return <AdminDisputes shipments={props.shipments} onResolve={props.onResolveDispute} currentUser={props.currentUser}/>;
      case AdminPage.ROUTES_MAP:
        return <AdminRoutesMap shipments={props.shipments} towns={props.towns} coords={props.coords} countryData={props.countryData} currentUser={props.currentUser} />;
      case AdminPage.LOGS:
        return <AdminLogs logs={props.logs} />;
      default:
        return props.currentUser.role === UserRole.SUPER_ADMIN 
            ? <AdminOverview shipments={props.shipments} drivers={props.drivers} />
            : <AdminShipments shipments={props.shipments} currentUser={props.currentUser} onCancelShipment={props.onCancelShipment} />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-150px)] bg-white/60 backdrop-blur-md border border-white/30 rounded-xl shadow-lg animate-fade-in">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-secondary-dark/95 text-white p-4 rounded-t-xl md:rounded-l-xl md:rounded-tr-none flex-shrink-0">
        <div className="mb-6 border-b border-secondary-hover pb-3">
          <h2 className="text-lg font-bold">Admin Menu</h2>
          <p className="text-xs text-slate-400">
            {props.currentUser.role} View ({props.currentUser.role === UserRole.SUPER_ADMIN ? 'Global' : props.currentUser.country})
          </p>
        </div>
        <nav>
          <ul>
            {filteredNavItems.map(page => (
              <li key={page}>
                <button
                  onClick={() => setActivePage(page)}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    activePage === page ? 'bg-primary text-white' : 'hover:bg-secondary'
                  }`}
                >
                  {page}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <header className="flex justify-between items-center border-b border-slate-200 pb-4 mb-6">
          <h1 className="text-2xl font-bold text-slate-800">{activePage}</h1>
           <div className="text-right">
              <p className="text-sm font-medium text-slate-600">{props.currentUser.name}</p>
              <p className="text-xs text-slate-500">{props.currentUser.assignedTown ? `(${props.currentUser.assignedTown} Office)` : ''}</p>
           </div>
        </header>
        <div className="animate-fade-in-fast">
          {renderContent()}
        </div>
      </main>
       <style>{`
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in {
            animation: fade-in 0.4s ease-out forwards;
        }
        @keyframes fade-in-fast {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-fast {
            animation: fade-in-fast 0.3s ease-out forwards;
        }
    `}</style>
    </div>
  );
};

export default AdminDashboard;