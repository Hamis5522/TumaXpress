
import React, { useState, useMemo, useEffect } from 'react';
import { Shipment, View, ShipmentStatus, PaymentStatus, Driver, LogEntry, UserRole, VehicleType, User, LogType, Country } from './types';
import Header from './components/Header';
import ShipmentForm from './components/ShipmentForm';
import Tracking from './components/Tracking';
import ConfirmationModal from './components/ConfirmationModal';
import Home from './components/Home';
import DriverDashboard from './components/DriverDashboard';
import Payment from './components/Payment';
import AdminDashboard from './components/admin/AdminDashboard';
import Login from './components/Login';
import Register from './components/Register';
import { MOCK_DRIVERS } from './data/mockDrivers';
import { MOCK_USERS } from './data/mockUsers';
import { LogService } from './services/logService';
import { COUNTRY_DATA } from './data/countryData';
import ServicePointsModal from './components/ServicePointsModal';
import BottomNavBar from './components/BottomNavBar';
import ShipmentsList from './components/ShipmentsList';
import Quote from './components/Quote';

const logService = new LogService();
const REMEMBERED_USER_KEY = 'tumaxpress-remembered-user-id';
const REMEMBERED_COUNTRY_KEY = 'tumaxpress-remembered-country';

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.HOME);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [activeShipment, setActiveShipment] = useState<Shipment | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>(MOCK_DRIVERS);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentCountry, setCurrentCountry] = useState<Country>(() => {
    return (localStorage.getItem(REMEMBERED_COUNTRY_KEY) as Country) || Country.UGANDA;
  });
  const [isServicePointsModalVisible, setIsServicePointsModalVisible] = useState(false);


  // Auto-login and country load effect
  useEffect(() => {
    const rememberedCountry = localStorage.getItem(REMEMBERED_COUNTRY_KEY) as Country;
    if (rememberedCountry && Object.values(Country).includes(rememberedCountry)) {
        setCurrentCountry(rememberedCountry);
    }

    const rememberedUserId = localStorage.getItem(REMEMBERED_USER_KEY);
    if (rememberedUserId) {
        const user = users.find(u => u.id === rememberedUserId);
        if (user) {
            setCurrentUser(user);
            if(user.role !== UserRole.SUPER_ADMIN) {
                setCurrentCountry(user.country); // Set country based on logged in user
            }
            addLog(`User ${user.name} automatically logged in.`, LogType.INFO);
        }
    }
  }, []); // Run only on initial app load

  useEffect(() => {
    if (currentUser) {
        if(currentUser.role !== UserRole.SUPER_ADMIN) {
            setCurrentCountry(currentUser.country);
        }
        switch(currentUser.role) {
            case UserRole.SUPER_ADMIN:
            case UserRole.ADMIN:
            case UserRole.SUPPORT_AGENT:
                setView(View.ADMIN_DASHBOARD);
                break;
            case UserRole.DRIVER:
                setView(View.DRIVER_DASHBOARD);
                break;
            default:
                setView(View.HOME);
        }
    }
  }, [currentUser]);

  const addLog = (message: string, type: LogEntry['type']) => {
    const newLog = logService.log(message, type);
    setLogs(prev => [newLog, ...prev]);
  };
  
  const handleRegister = (user: Omit<User, 'id' | 'isVerified'>) => {
    const newUser: User = {
        ...user,
        id: `user-${Date.now()}`,
        isVerified: true, // Mark as verified after completing the flow
    };
    setUsers(prev => [...prev, newUser]);
    addLog(`New user registered: ${user.name} (${user.role}) in ${user.country}`, LogType.SUCCESS);
    setCurrentUser(newUser); // Automatically log in the new user
    handleCountryChange(user.country);
  };

  const handleCreateUser = (user: Omit<User, 'id'>) => {
    const newUser: User = {
        ...user,
        id: `user-${Date.now()}`
    };
    setUsers(prev => [...prev, newUser]);
    addLog(`New user created by ${currentUser?.name}: ${user.name} (${user.role} in ${user.country})`, LogType.SUCCESS);
  };
  
  const handleUpdateUserVerification = (userId: string, isVerified: boolean) => {
    setUsers(prevUsers =>
        prevUsers.map(user => {
            if (user.id === userId) {
                const action = isVerified ? 'granted' : 'revoked';
                addLog(`Access for user ${user.name} (${user.email}) has been ${action} by ${currentUser?.name}.`, isVerified ? LogType.SUCCESS : LogType.WARN);
                return { ...user, isVerified };
            }
            return user;
        })
    );
  };

  const handleLogin = (email: string, password: string, rememberMe: boolean) => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user && user.password === password) {
        if (!user.isVerified) {
            alert("Your account access has been revoked. Please contact an administrator.");
            return;
        }
        setCurrentUser(user);
        addLog(`User ${user.name} logged in.`, LogType.INFO);

        if (rememberMe) {
            localStorage.setItem(REMEMBERED_USER_KEY, user.id);
        } else {
            localStorage.removeItem(REMEMBERED_USER_KEY);
        }
    } else {
        alert("Invalid email or password. Please try again.");
    }
  };

  const handleLogout = () => {
    addLog(`User ${currentUser?.name} logged out.`, LogType.INFO);
    localStorage.removeItem(REMEMBERED_USER_KEY);
    setCurrentUser(null);
    setView(View.HOME);
  };
  
  const handleCountryChange = (country: Country) => {
    // This handler is now only for logged-out users to set the context for registration.
    if (!currentUser) {
      setCurrentCountry(country);
      localStorage.setItem(REMEMBERED_COUNTRY_KEY, country);
    }
  };

  const handleInitiatePayment = (shipment: Omit<Shipment, 'paymentStatus' | 'vehicleType' | 'country'>) => {
    const vehicleTypes = Object.values(VehicleType);
    const randomVehicleType = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
    
    const newShipmentWithStatus: Shipment = {
        ...shipment,
        paymentStatus: PaymentStatus.PENDING,
        vehicleType: randomVehicleType,
        country: currentCountry,
        senderId: currentUser?.id,
    };
    setActiveShipment(newShipmentWithStatus);
    addLog(`Shipment creation initiated: ${shipment.trackingId}`, LogType.INFO);
    setView(View.PAYMENT);
  };
  
  const handlePaymentSuccess = () => {
    if (!activeShipment) return;
    const paidShipment = { ...activeShipment, paymentStatus: PaymentStatus.ESCROW };
    setShipments(prev => [paidShipment, ...prev]);
    addLog(`Payment successful for ${activeShipment.trackingId}. Funds in escrow.`, LogType.SUCCESS);
    setView(View.CONFIRMATION);
  };

  const handleCloseConfirmation = () => {
    setActiveShipment(null);
    setView(View.HOME);
  }
  
  const handleNavigate = (newView: View) => {
    if (currentUser) {
        // Prevent non-senders from accessing sender-only views
        if(currentUser.role !== UserRole.SENDER && [View.HOME, View.SEND, View.QUOTE, View.SHIPMENTS_FROM_ME, View.SHIPMENTS_TO_ME].includes(newView)) {
            return;
        }
    }
    setView(newView);
  }

  const handleAcceptShipment = (trackingId: string) => {
    setShipments(prevShipments => 
      prevShipments.map(shipment => 
        shipment.trackingId === trackingId 
          ? { ...shipment, status: ShipmentStatus.ACCEPTED_BY_DRIVER } 
          : shipment
      )
    );
    addLog(`Shipment ${trackingId} accepted by driver.`, LogType.INFO);
  };

  const handleRaiseDispute = (trackingId: string) => {
    setShipments(prevShipments => 
      prevShipments.map(shipment => 
        shipment.trackingId === trackingId 
          ? { ...shipment, status: ShipmentStatus.DISPUTE_RAISED, paymentStatus: PaymentStatus.DISPUTED } 
          : shipment
      )
    );
    addLog(`Dispute raised for shipment ${trackingId}. Payment held.`, LogType.WARN);
    alert('Dispute raised. Our team will investigate. Payment for this shipment is now on hold.');
    setView(View.HOME); // Navigate away to allow re-searching
    setView(View.TRACK);
  };

  const handleResolveDispute = (trackingId: string, resolution: 'SENDER' | 'DRIVER') => {
    setShipments(prevShipments =>
        prevShipments.map(shipment => {
            if (shipment.trackingId === trackingId) {
                const isResolvedForSender = resolution === 'SENDER';
                addLog(`Dispute for ${trackingId} resolved for ${resolution}. Payment ${isResolvedForSender ? 'refunded' : 'released'}.`, LogType.SUCCESS);
                return {
                    ...shipment,
                    status: ShipmentStatus.DISPUTE_RESOLVED,
                    paymentStatus: isResolvedForSender ? PaymentStatus.REFUNDED : PaymentStatus.RELEASED,
                };
            }
            return shipment;
        })
    );
  };
  
  const handleCancelShipment = (trackingId: string) => {
    setShipments(prevShipments =>
      prevShipments.map(shipment => {
        if (shipment.trackingId === trackingId && shipment.status === ShipmentStatus.AWAITING_DROPOFF) {
            addLog(`Shipment ${trackingId} canceled by ${currentUser?.name}. Payment refunded.`, LogType.WARN);
            return {
                ...shipment,
                status: ShipmentStatus.CANCELED,
                paymentStatus: PaymentStatus.REFUNDED,
            };
        }
        return shipment;
      })
    );
  };

  const handleDriverStatusChange = (driverId: string, newStatus: Driver['status']) => {
    setDrivers(prevDrivers =>
        prevDrivers.map(driver => {
            if (driver.id === driverId) {
                addLog(`Driver ${driver.name}'s status changed to ${newStatus}.`, LogType.INFO);
                return { ...driver, status: newStatus };
            }
            return driver;
        })
    );
  };

  const handleOpenServicePoints = () => setIsServicePointsModalVisible(true);
  const handleCloseServicePoints = () => setIsServicePointsModalVisible(false);


  const availableForDriver = shipments.filter(s => s.status === ShipmentStatus.AWAITING_DROPOFF);
  const driverShipments = shipments.filter(s => s.status !== ShipmentStatus.AWAITING_DROPOFF);
  const activeDriverShipments = driverShipments.filter(s => ![ShipmentStatus.DELIVERED, ShipmentStatus.DISPUTE_RAISED, ShipmentStatus.DISPUTE_RESOLVED, ShipmentStatus.CANCELED].includes(s.status));

  const mainContent = useMemo(() => {
    const countryData = COUNTRY_DATA[currentCountry];
    const { towns, coords, distances } = countryData;

    if (!currentUser) {
        // Public content, handle navigation
        switch(view) {
            case View.LOGIN:
                return <Login onLogin={handleLogin} onNavigateRegister={() => setView(View.REGISTER)} />;
            case View.REGISTER:
                return <Register onRegister={handleRegister} onNavigateLogin={() => setView(View.LOGIN)} initialCountry={currentCountry} />;
            case View.QUOTE:
                return <Quote setView={handleNavigate} towns={towns} distances={distances} />;
            case View.HOME:
            default:
                return <Home shipments={shipments} onRaiseDispute={handleRaiseDispute} setView={handleNavigate} currentUser={currentUser} distances={distances} />;
        }
    }

    // Logged-in content
    switch (currentUser.role) {
        case UserRole.SUPER_ADMIN:
        case UserRole.ADMIN:
        case UserRole.SUPPORT_AGENT:
            if (view === View.TRACK) {
                return <Tracking shipments={shipments} onRaiseDispute={handleRaiseDispute} distances={countryData.distances} currentUser={currentUser} />;
            }

            const isSuperAdmin = currentUser.role === UserRole.SUPER_ADMIN;

            // Super Admins see all data; others see data filtered by their country.
            const visibleShipments = isSuperAdmin ? shipments : shipments.filter(s => s.country === currentUser.country);
            const visibleDrivers = isSuperAdmin ? drivers : drivers.filter(d => d.country === currentUser.country);
            
            // For a super admin, the user list shows everyone. For other admins, it's filtered by their country.
            const visibleUsers = isSuperAdmin ? users : users.filter(u => u.country === currentUser.country);


            return (
                <AdminDashboard 
                    shipments={visibleShipments}
                    drivers={visibleDrivers}
                    logs={logs} // Logs are not country-specific
                    users={visibleUsers}
                    onResolveDispute={handleResolveDispute}
                    onDriverStatusChange={handleDriverStatusChange}
                    onCreateUser={handleCreateUser}
                    onUpdateUserVerification={handleUpdateUserVerification}
                    onCancelShipment={handleCancelShipment}
                    currentUser={currentUser}
                    towns={towns}
                    coords={coords}
                    countryData={COUNTRY_DATA}
                />
            );
        case UserRole.DRIVER:
            if (view === View.TRACK) {
                return <Tracking shipments={shipments} onRaiseDispute={handleRaiseDispute} distances={countryData.distances} currentUser={currentUser} />;
            }
             return (
                <DriverDashboard 
                    availableShipments={availableForDriver}
                    myActiveShipments={activeDriverShipments}
                    allMyShipments={driverShipments}
                    onAcceptShipment={handleAcceptShipment}
                    towns={towns}
                    countryData={countryData}
                />
            );
        case UserRole.SENDER:
        default:
             switch (view) {
                case View.HOME: return <Home shipments={shipments} onRaiseDispute={handleRaiseDispute} setView={handleNavigate} currentUser={currentUser} distances={distances} />;
                case View.SEND: return <ShipmentForm onInitiatePayment={handleInitiatePayment} towns={towns} distances={countryData.distances} />;
                case View.QUOTE: return <Quote setView={handleNavigate} towns={towns} distances={distances} />;
                case View.PAYMENT: return activeShipment && <Payment shipment={activeShipment} onPaymentSuccess={handlePaymentSuccess} />;
                case View.TRACK: return <Tracking shipments={shipments} onRaiseDispute={handleRaiseDispute} distances={countryData.distances} currentUser={currentUser} />;
                case View.SHIPMENTS_TO_ME:
                    const shipmentsToMe = shipments.filter(s => s.receiver.phone === currentUser.phone);
                    return <ShipmentsList
                        title="Packages To Me"
                        shipments={shipmentsToMe}
                        emptyStateContent={
                            <div className="text-center py-16 bg-white rounded-lg shadow-sm border">
                                <p className="text-slate-500">You have not received any packages yet.</p>
                            </div>
                        }
                    />;
                case View.SHIPMENTS_FROM_ME:
                    const shipmentsFromMe = shipments.filter(s => s.senderId === currentUser.id);
                    return <ShipmentsList
                        title="Packages From Me"
                        shipments={shipmentsFromMe}
                        emptyStateContent={
                            <div className="text-center py-16 bg-white rounded-lg shadow-sm border">
                                <p className="text-slate-500 mb-4">You haven't sent any packages yet.</p>
                                <button
                                    onClick={() => setView(View.SEND)}
                                    className="px-6 py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary-hover transition shadow"
                                >
                                    Create a New Delivery
                                </button>
                            </div>
                        }
                    />;
                case View.DRIVER_DASHBOARD:
                case View.ADMIN_DASHBOARD:
                case View.LOGIN:
                case View.REGISTER:
                    return <Home shipments={shipments} onRaiseDispute={handleRaiseDispute} setView={handleNavigate} currentUser={currentUser} distances={distances} />;
                default: return <Home shipments={shipments} onRaiseDispute={handleRaiseDispute} setView={handleNavigate} currentUser={currentUser} distances={distances} />;
            }
    }
  }, [view, shipments, drivers, logs, activeShipment, currentUser, users, currentCountry]);

  const isAdminView = currentUser && [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUPPORT_AGENT].includes(currentUser.role);
  const isHomePage = view === View.HOME;
  const showBottomNav = !currentUser || currentUser.role === UserRole.SENDER;
  
  return (
    <div className={`min-h-screen text-slate-800 ${showBottomNav ? 'pb-16' : 'pb-[env(safe-area-inset-bottom)]'}`}>
      <Header currentView={view} setView={handleNavigate} currentUser={currentUser} onLogout={handleLogout} />
      {isHomePage ? (
        mainContent
      ) : (
        <main className={`${isAdminView ? 'p-4 sm:p-6 md:p-8 max-w-full' : 'p-4 sm:p-6 md:p-8 max-w-7xl'} mx-auto`}>
            {mainContent}
        </main>
      )}

      {view === View.CONFIRMATION && activeShipment && (
        <ConfirmationModal shipment={activeShipment} onClose={handleCloseConfirmation} />
      )}
      <ServicePointsModal
          isOpen={isServicePointsModalVisible}
          onClose={handleCloseServicePoints}
          initialCountry={currentCountry}
          countryData={COUNTRY_DATA}
      />
      {showBottomNav && (
        <BottomNavBar
          currentView={view}
          setView={handleNavigate}
          onServicePointsClick={handleOpenServicePoints}
          currentUser={currentUser}
          shipments={shipments}
        />
      )}
    </div>
  );
};

export default App;
