
import React, { useState } from 'react';
import { Shipment, LogEntry, AdminPage, UserRole, User, Country, ServicePoint, ShipmentStatus, LostItemReport, FoundItemReport, MatchResult } from '../../types';
import AdminOverview from './AdminOverview';
import AdminShipments from './AdminShipments';
import AdminPayments from './AdminPayments';
import AdminDisputes from './AdminDisputes';
import AdminRoutesMap from './AdminRoutesMap';
import AdminLogs from './AdminLogs';
import AdminUsers from './AdminUsers';
import { COUNTRY_DATA } from '../../data/countryData';
import AdminShipmentHistory from './AdminShipmentHistory';
import AdminAnalytics from './AdminAnalytics';
import AdminLocations from './AdminLocations';
import AdminLostAndFound from './AdminLostAndFound';

interface AdminDashboardProps {
  shipments: Shipment[];
  logs: LogEntry[];
  users: User[];
  lostItemReports: LostItemReport[];
  foundItemReports: FoundItemReport[];
  onResolveDispute: (trackingId: string, resolution: 'SENDER' | 'DRIVER') => void;
  onCreateUser: (user: Omit<User, 'id'>) => void;
  onUpdateUserVerification: (userId: string, isVerified: boolean) => void;
  onCancelShipment: (trackingId: string) => void;
  onConfirmMatch: (lostReportId: string, foundReportId: string) => void;
  findBestMatches: (lostShipment: Shipment, foundItems: FoundItemReport[]) => Promise<MatchResult[]>;
  currentUser: User;
  towns: string[];
  coords: Record<string, { x: number; y: number }>;
  countryData: typeof COUNTRY_DATA;
  onAddTown: (country: Country, townName: string) => void;
  onDeleteTown: (country: Country, townName: string) => void;
  onAddServicePoint: (servicePoint: Omit<ServicePoint, 'id'>) => void;
  onEditServicePoint: (updatedServicePoint: ServicePoint) => void;
  onDeleteServicePoint: (servicePointId: string, country: Country) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = (props) => {
  const [activePage, setActivePage] = useState<AdminPage>(
      props.currentUser.role === UserRole.SUPER_ADMIN ? AdminPage.OVERVIEW : AdminPage.SHIPMENTS
  );

  const getFilteredNavItems = (role: UserRole): AdminPage[] => {
    const allPages = Object.values(AdminPage);
    // Filter out pages based on role
    
    switch (role) {
        case UserRole.SUPER_ADMIN:
            return allPages;
        case UserRole.ADMIN:
            return allPages.filter(p => 
                p !== AdminPage.LOGS &&
                p !== AdminPage.OVERVIEW &&
                p !== AdminPage.ANALYTICS &&
                p !== AdminPage.SHIPMENT_HISTORY &&
                p !== AdminPage.PAYMENTS
            );
        case UserRole.SUPPORT_AGENT:
            return [AdminPage.SHIPMENTS, AdminPage.SHIPMENT_HISTORY, AdminPage.DISPUTES, AdminPage.LOST_AND_FOUND];
        default:
            return [];
    }
  };

  const navItems = getFilteredNavItems(props.currentUser.role);

  const renderContent = () => {
    switch(activePage) {
        case AdminPage.OVERVIEW:
            return <AdminOverview shipments={props.shipments} currentUser={props.currentUser} />;
        case AdminPage.ANALYTICS:
            return <AdminAnalytics shipments={props.shipments} users={props.users} countryData={props.countryData} />;
        case AdminPage.SHIPMENTS:
            // Show shipments that are not in a final state
            return <AdminShipments shipments={props.shipments.filter(s => ![ShipmentStatus.DELIVERED, ShipmentStatus.CANCELED, ShipmentStatus.DISPUTE_RESOLVED].includes(s.status))} currentUser={props.currentUser} onCancelShipment={props.onCancelShipment} />;
        case AdminPage.SHIPMENT_HISTORY:
            // Show shipments that are in a final state
            return <AdminShipmentHistory shipments={props.shipments.filter(s => [ShipmentStatus.DELIVERED, ShipmentStatus.CANCELED, ShipmentStatus.DISPUTE_RESOLVED].includes(s.status))} currentUser={props.currentUser} />;
        case AdminPage.USERS:
            return <AdminUsers users={props.users} onCreateUser={props.onCreateUser} onUpdateUserVerification={props.onUpdateUserVerification} countryData={props.countryData} currentUser={props.currentUser} />;
        case AdminPage.PAYMENTS:
            return <AdminPayments shipments={props.shipments} />;
        case AdminPage.DISPUTES:
            return <AdminDisputes shipments={props.shipments} onResolve={props.onResolveDispute} currentUser={props.currentUser} />;
        case AdminPage.LOST_AND_FOUND:
            return <AdminLostAndFound lostReports={props.lostItemReports} foundReports={props.foundItemReports} onConfirmMatch={props.onConfirmMatch} findBestMatches={props.findBestMatches} currentUser={props.currentUser} />;
        case AdminPage.ROUTES_MAP:
            return <AdminRoutesMap shipments={props.shipments} towns={props.towns} coords={props.coords} countryData={props.countryData} currentUser={props.currentUser} />;
        case AdminPage.LOCATIONS:
            return <AdminLocations countryData={props.countryData} currentUser={props.currentUser} onAddTown={props.onAddTown} onDeleteTown={props.onDeleteTown} onAddServicePoint={props.onAddServicePoint} onEditServicePoint={props.onEditServicePoint} onDeleteServicePoint={props.onDeleteServicePoint} />;
        case AdminPage.LOGS:
            return <AdminLogs logs={props.logs} />;
        default:
            return <div>Select a page</div>
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8">
      <aside className="md:w-64 flex-shrink-0">
        <div className="sticky top-24">
          <h2 className="text-lg font-bold text-slate-800 mb-4">
            {props.currentUser.role === UserRole.SUPER_ADMIN ? "Super Admin" : 
             props.currentUser.role === UserRole.SUPPORT_AGENT ? "Support" : "Admin"} Panel
          </h2>
          <nav className="flex flex-col space-y-2">
            {navItems.map(page => (
                <button
                    key={page}
                    onClick={() => setActivePage(page)}
                    className={`px-4 py-2 text-left rounded-md text-sm font-medium transition-colors ${
                        activePage === page 
                        ? 'bg-primary text-white' 
                        : 'text-slate-600 hover:bg-orange-100'
                    }`}
                >
                    {page}
                </button>
            ))}
          </nav>
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">{activePage}</h1>
        {renderContent()}
      </main>
    </div>
  );
};

export default AdminDashboard;
