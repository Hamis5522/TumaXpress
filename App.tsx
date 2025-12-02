
import React, { useState, useMemo, useEffect } from 'react';
import { Shipment, View, ShipmentStatus, PaymentStatus, LogEntry, UserRole, VehicleType, User, LogType, Country, ServicePoint, LostItemReport, FoundItemReport, LostReportStatus, FoundReportStatus, Language } from './types';
import Header from './components/Header';
import ShipmentForm from './components/ShipmentForm';
import Tracking from './components/Tracking';
import ConfirmationModal from './components/ConfirmationModal';
import Home from './components/Home';
import Payment from './components/Payment';
import AdminDashboard from './components/admin/AdminDashboard';
import Login from './components/Login';
import Register from './components/Register';
import { MOCK_USERS } from './data/mockUsers';
import { LogService } from './services/logService';
import { COUNTRY_DATA } from './data/countryData';
import ServicePointsModal from './components/ServicePointsModal';
import BottomNavBar from './components/BottomNavBar';
import ShipmentsList from './components/ShipmentsList';
import Quote from './components/Quote';
import { notificationService } from './services/notificationService';
import SplashScreen from './components/SplashScreen';
import Onboarding from './components/Onboarding';
import { findBestMatches } from './services/geminiService';
import { LanguageProvider } from './contexts/LanguageContext';
import SideDrawer from './components/SideDrawer';
import FraudAwareness from './components/FraudAwareness';
import LegalNotice from './components/LegalNotice';
import Eula from './components/Eula';
import PrivacyStatement from './components/PrivacyStatement';
import DisputeResolution from './components/DisputeResolution';
import HelpCenter from './components/HelpCenter';
import LegalHub from './components/LegalHub';
import FloatingActionButton from './components/FloatingActionButton';

const logService = new LogService();
const REMEMBERED_USER_KEY = 'tumaxpress-remembered-user-id';
const REMEMBERED_COUNTRY_KEY = 'tumaxpress-remembered-country';
const ONBOARDING_COMPLETE_KEY = 'tumaxpress-onboarding-complete';

const App: React.FC = () => {
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const [isSplashFading, setIsSplashFading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      return !localStorage.getItem(ONBOARDING_COMPLETE_KEY);
    } catch (e) {
      console.warn("Could not access localStorage. Onboarding will show.");
      return true;
    }
  });
  const [view, setView] = useState<View>(View.HOME);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [activeShipment, setActiveShipment] = useState<Shipment | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentCountry, setCurrentCountry] = useState<Country>(() => {
    return (localStorage.getItem(REMEMBERED_COUNTRY_KEY) as Country) || Country.UGANDA;
  });
  const [isServicePointsModalVisible, setIsServicePointsModalVisible] = useState(false);
  const [countryData, setCountryData] = useState(COUNTRY_DATA);
  const [lostItemReports, setLostItemReports] = useState<LostItemReport[]>([]);
  const [foundItemReports, setFoundItemReports] = useState<FoundItemReport[]>([]);


  // Splash screen effect
  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setIsSplashFading(true);
    }, 4000); // Start fading after 4s

    const visibilityTimer = setTimeout(() => {
      setIsSplashVisible(false);
    }, 4700); // Remove from DOM after 4.7s (4s + 0.7s fade)

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(visibilityTimer);
    };
  }, []);
  
  // Auto-login, country load, and notification permission request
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
            notificationService.requestPermission();
        }
    }
  }, []); // Run only on initial app load

  // Effect for simulating background status updates
  useEffect(() => {
    const interval = setInterval(() => {
      const statuses: ShipmentStatus[] = [
        ShipmentStatus.AWAITING_DROPOFF,
        ShipmentStatus.PROCESSING, // New intermediate state instead of ACCEPTED_BY_DRIVER
        ShipmentStatus.IN_TRANSIT,
        ShipmentStatus.READY_FOR_PICKUP,
        ShipmentStatus.DELIVERED,
      ];

      setShipments(prevShipments => {
        let hasChanged = false;
        const updatedShipments = prevShipments.map(shipment => {
          // Don't update terminal statuses
          if ([ShipmentStatus.DELIVERED, ShipmentStatus.DISPUTE_RAISED, ShipmentStatus.CANCELED, ShipmentStatus.DISPUTE_RESOLVED, ShipmentStatus.LOST].includes(shipment.status)) {
            return shipment;
          }

          // Simulation: 10% chance to move to next stage every 15s
          if (Math.random() < 0.1) { 
            const currentStatusIndex = statuses.indexOf(shipment.status);
            if (currentStatusIndex < statuses.length - 1) {
              const newStatus = statuses[currentStatusIndex + 1];
              hasChanged = true;

              // Check if the current user should be notified
              if (currentUser && (currentUser.id === shipment.senderId || currentUser.phone === shipment.receiver.phone)) {
                 notificationService.showNotification(
                    `Shipment Update: ${newStatus}`,
                    { body: `Your package ${shipment.trackingId} is now ${newStatus.toLowerCase()}.` }
                 );
              }

              return { ...shipment, status: newStatus };
            }
          }
          return shipment;
        });

        return hasChanged ? updatedShipments : prevShipments;
      });
    }, 15000); // Check for updates every 15 seconds

    return () => clearInterval(interval);
  }, [currentUser]); // Rerun if current user changes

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
        id: `user-${Date.now()}`,
        preferredLanguage: Language.ENGLISH // Default for admin-created users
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

        notificationService.requestPermission();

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
    
    const newShipmentWithDetails: Shipment = {
        ...shipment,
        paymentStatus: PaymentStatus.PENDING,
        vehicleType: randomVehicleType,
        country: currentCountry,
        senderId: currentUser?.id,
    };

    setActiveShipment(newShipmentWithDetails);
    setView(View.PAYMENT);
  };
  
  const handlePaymentSuccess = () => {
    if (activeShipment) {
      const paidShipment: Shipment = { ...activeShipment, paymentStatus: PaymentStatus.ESCROW };
      setShipments(prev => [paidShipment, ...prev]);
      addLog(`Payment successful for shipment ${paidShipment.trackingId}.`, LogType.SUCCESS);
      setView(View.CONFIRMATION);
    }
  };
  
  const handleConfirmationClose = () => {
    setActiveShipment(null);
    setView(View.HOME);
  };

  const handleRaiseDispute = (trackingId: string) => {
    setShipments(prev => prev.map(s => {
        if (s.trackingId === trackingId) {
            addLog(`Dispute raised for shipment ${trackingId}.`, LogType.WARN);
            return { ...s, status: ShipmentStatus.DISPUTE_RAISED, paymentStatus: PaymentStatus.DISPUTED };
        }
        return s;
    }));
  };
  
  const handleResolveDispute = (trackingId: string, resolution: 'SENDER' | 'DRIVER') => {
    // Reusing the same function signature, but semantically 'DRIVER' now means 'PLATFORM/CARRIER'
    setShipments(prev => prev.map(s => {
        if (s.trackingId === trackingId) {
            const paymentStatus = resolution === 'SENDER' ? PaymentStatus.REFUNDED : PaymentStatus.RELEASED;
            addLog(`Dispute for ${trackingId} resolved in favor of ${resolution === 'SENDER' ? 'Sender' : 'Platform'} by ${currentUser?.name}. Payment status: ${paymentStatus}.`, LogType.SUCCESS);
            return { ...s, status: ShipmentStatus.DISPUTE_RESOLVED, paymentStatus };
        }
        return s;
    }));
  };
  
  
  const handleCancelShipment = (trackingId: string) => {
    if (window.confirm(`Are you sure you want to cancel shipment ${trackingId}? This action cannot be undone.`)) {
        setShipments(prev => prev.map(s => {
            if (s.trackingId === trackingId && s.status === ShipmentStatus.AWAITING_DROPOFF) {
                addLog(`Shipment ${trackingId} was canceled by ${currentUser?.name}.`, LogType.WARN);
                return { ...s, status: ShipmentStatus.CANCELED, paymentStatus: PaymentStatus.REFUNDED };
            }
            return s;
        }));
    }
  };

  const handleReportLost = (trackingId: string) => {
    const shipmentToReport = shipments.find(s => s.trackingId === trackingId);
    if (!shipmentToReport || !currentUser) return;
    
    // Create a new Lost Item Report
    const newReport: LostItemReport = {
        id: `LIR-${Date.now()}`,
        shipment: shipmentToReport,
        reportedById: currentUser.id,
        reportedAt: new Date(),
        lastKnownLocation: shipmentToReport.destination, // Defaulting to destination
        status: LostReportStatus.OPEN
    };
    
    setLostItemReports(prev => [newReport, ...prev]);
    
    // Update the shipment's status
    setShipments(prev => prev.map(s => 
        s.trackingId === trackingId ? { ...s, status: ShipmentStatus.LOST } : s
    ));
    
    addLog(`Shipment ${trackingId} reported as lost by user ${currentUser.name}.`, LogType.WARN);
    alert("Your report has been submitted. Our support team will investigate and contact you soon.");
  };
  
  
  const handleConfirmMatch = (lostReportId: string, foundReportId: string) => {
    setLostItemReports(prev => prev.map(r => r.id === lostReportId ? {...r, status: LostReportStatus.ITEM_FOUND} : r));
    setFoundItemReports(prev => prev.map(r => r.id === foundReportId ? {...r, status: FoundReportStatus.CLAIMED, linkedLostReportId: lostReportId} : r));
    addLog(`Match confirmed between Lost Report ${lostReportId} and Found Report ${foundReportId} by ${currentUser?.name}.`, LogType.SUCCESS);
  };

  const handleAddTown = (country: Country, townName: string) => {
    setCountryData(prevData => {
        const countryInfo = prevData[country];
        if (countryInfo && !countryInfo.towns.includes(townName)) {
            const updatedTowns = [...countryInfo.towns, townName].sort();
            addLog(`Town '${townName}' added to ${country} by ${currentUser?.name}.`, LogType.INFO);
            return {
                ...prevData,
                [country]: {
                    ...countryInfo,
                    towns: updatedTowns,
                }
            };
        }
        return prevData;
    });
  };
  
  const handleDeleteTown = (country: Country, townName: string) => {
    if (window.confirm(`Are you sure you want to delete '${townName}'? This could affect existing routes and service points.`)) {
        setCountryData(prevData => {
            const countryInfo = prevData[country];
            if (countryInfo) {
                addLog(`Town '${townName}' deleted from ${country} by ${currentUser?.name}.`, LogType.WARN);
                return {
                    ...prevData,
                    [country]: {
                        ...countryInfo,
                        towns: countryInfo.towns.filter(t => t !== townName),
                    }
                };
            }
            return prevData;
        });
    }
  };
  
  const handleAddServicePoint = (servicePoint: Omit<ServicePoint, 'id'>) => {
    const newSp: ServicePoint = { ...servicePoint, id: `sp-${Date.now()}` };
    setCountryData(prevData => {
        const countryInfo = prevData[servicePoint.country];
        if (countryInfo) {
            addLog(`Service Point '${newSp.name}' added in ${newSp.town} by ${currentUser?.name}.`, LogType.SUCCESS);
            return {
                ...prevData,
                [servicePoint.country]: {
                    ...countryInfo,
                    servicePoints: [...countryInfo.servicePoints, newSp]
                }
            };
        }
        return prevData;
    });
  };
  
  const handleEditServicePoint = (updatedServicePoint: ServicePoint) => {
    setCountryData(prevData => {
        const countryInfo = prevData[updatedServicePoint.country];
        if (countryInfo) {
            addLog(`Service Point '${updatedServicePoint.name}' updated by ${currentUser?.name}.`, LogType.INFO);
            return {
                ...prevData,
                [updatedServicePoint.country]: {
                    ...countryInfo,
                    servicePoints: countryInfo.servicePoints.map(sp => sp.id === updatedServicePoint.id ? updatedServicePoint : sp)
                }
            };
        }
        return prevData;
    });
  };
  
  const onDeleteServicePoint = (servicePointId: string, country: Country) => {
    setCountryData(prevData => {
        const countryInfo = prevData[country];
        if (countryInfo) {
            addLog(`Service Point ID ${servicePointId} deleted from ${country} by ${currentUser?.name}.`, LogType.WARN);
            return {
                ...prevData,
                [country]: {
                    ...countryInfo,
                    servicePoints: countryInfo.servicePoints.filter(sp => sp.id !== servicePointId),
                }
            };
        }
        return prevData;
    });
  };

  const countryConfig = useMemo(() => countryData[currentCountry] || countryData[Country.UGANDA], [currentCountry, countryData]);
  const shipmentsToMe = useMemo(() => shipments.filter(s => currentUser && s.receiver.phone === currentUser.phone), [shipments, currentUser]);
  const shipmentsFromMe = useMemo(() => shipments.filter(s => currentUser && s.senderId === currentUser.id), [shipments, currentUser]);
  

  const renderView = () => {
    switch(view) {
      case View.HOME:
        return <Home shipments={shipments} onRaiseDispute={handleRaiseDispute} setView={setView} currentUser={currentUser} distances={countryConfig.distances} />;
      case View.SEND:
        return <ShipmentForm onInitiatePayment={handleInitiatePayment} towns={countryConfig.towns} distances={countryConfig.distances} />;
      case View.QUOTE:
        return <Quote setView={setView} towns={countryConfig.towns} distances={countryConfig.distances} />;
      case View.TRACK:
        return <Tracking shipments={shipments} onRaiseDispute={handleRaiseDispute} onReportLost={handleReportLost} distances={countryConfig.distances} currentUser={currentUser} />;
      case View.SHIPMENTS_TO_ME:
        return <ShipmentsList title="Shipments To Me" shipments={shipmentsToMe} emptyStateContent={<p>No one has sent you a package yet.</p>} />;
      case View.SHIPMENTS_FROM_ME:
         return <ShipmentsList title="Shipments From Me" shipments={shipmentsFromMe} emptyStateContent={<p>You haven't sent any packages yet.</p>} />;
      case View.PAYMENT:
        if (!activeShipment) {
          setView(View.SEND);
          return null;
        }
        return <Payment shipment={activeShipment} onPaymentSuccess={handlePaymentSuccess} />;
      case View.ADMIN_DASHBOARD:
        if (!currentUser || ![UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.SUPPORT_AGENT].includes(currentUser.role)) {
          setView(View.HOME);
          return null;
        }
        // Filter data for non-super-admins
        const shipmentsForAdmin = currentUser.role === UserRole.SUPER_ADMIN ? shipments : shipments.filter(s => s.country === currentUser.country);
        const usersForAdmin = currentUser.role === UserRole.SUPER_ADMIN ? users : users.filter(u => u.country === currentUser.country);
        const lostForAdmin = currentUser.role === UserRole.SUPER_ADMIN ? lostItemReports : lostItemReports.filter(r => r.shipment.country === currentUser.country);
        const foundForAdmin = currentUser.role === UserRole.SUPER_ADMIN ? foundItemReports : foundItemReports.filter(r => {
            const sp = countryData[currentUser.country].servicePoints.find(sp => sp.town === r.foundAtLocation);
            return sp?.country === currentUser.country;
        });

        return <AdminDashboard 
                    shipments={shipmentsForAdmin} 
                    logs={logs} 
                    users={usersForAdmin}
                    lostItemReports={lostForAdmin}
                    foundItemReports={foundForAdmin}
                    onResolveDispute={handleResolveDispute}
                    onCreateUser={handleCreateUser}
                    onUpdateUserVerification={handleUpdateUserVerification}
                    onCancelShipment={handleCancelShipment}
                    onConfirmMatch={handleConfirmMatch}
                    findBestMatches={findBestMatches}
                    currentUser={currentUser}
                    towns={countryConfig.towns}
                    coords={countryConfig.coords}
                    countryData={countryData}
                    onAddTown={handleAddTown}
                    onDeleteTown={handleDeleteTown}
                    onAddServicePoint={handleAddServicePoint}
                    onEditServicePoint={handleEditServicePoint}
                    onDeleteServicePoint={onDeleteServicePoint}
                />;
      case View.LOGIN:
        return <Login onLogin={handleLogin} onNavigateRegister={() => setView(View.REGISTER)} />;
      case View.REGISTER:
        return <Register onRegister={handleRegister} onNavigateLogin={() => setView(View.LOGIN)} initialCountry={currentCountry} />;
      case View.FRAUD_AWARENESS:
        return <FraudAwareness />;
      case View.LEGAL_NOTICE:
        return <LegalNotice />;
      case View.EULA:
        return <Eula />;
      case View.PRIVACY_STATEMENT:
        return <PrivacyStatement />;
      case View.DISPUTE_RESOLUTION:
        return <DisputeResolution />;
      case View.HELP_CENTER:
        return <HelpCenter />;
      case View.LEGAL_HUB:
        return <LegalHub setView={setView} />;
      default:
        return <div>Not implemented</div>;
    }
  };

  if (isSplashVisible) {
    return <SplashScreen isFading={isSplashFading} />;
  }

  return (
    <LanguageProvider currentUser={currentUser}>
      {showOnboarding ? (
        <Onboarding onFinish={() => {
            setShowOnboarding(false);
            try {
                localStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
            } catch (e) {
                console.warn("Could not write to localStorage.");
            }
        }} />
      ) : (
        <div className="bg-orange-50/50 min-h-screen">
          <Header 
            currentView={view} 
            setView={setView} 
            currentUser={currentUser} 
            onLogout={handleLogout} 
            onMenuClick={() => setIsDrawerOpen(true)}
          />
          <SideDrawer 
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            setView={setView}
            currentUser={currentUser}
            onLogout={handleLogout}
            onServicePointsClick={() => {
              setIsDrawerOpen(false);
              setIsServicePointsModalVisible(true);
            }}
          />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 pb-24">
            {renderView()}
          </main>
          {activeShipment && view === View.CONFIRMATION && (
            <ConfirmationModal shipment={activeShipment} onClose={handleConfirmationClose} />
          )}
          {![View.ADMIN_DASHBOARD].includes(view) && (
            <>
              <BottomNavBar 
                currentView={view} 
                setView={setView} 
                onServicePointsClick={() => setIsServicePointsModalVisible(true)}
                currentUser={currentUser}
                shipments={shipments}
              />
              <FloatingActionButton />
            </>
          )}
          <ServicePointsModal 
            isOpen={isServicePointsModalVisible}
            onClose={() => setIsServicePointsModalVisible(false)}
            initialCountry={currentCountry}
            countryData={countryData}
          />
        </div>
      )}
    </LanguageProvider>
  );
};

export default App;
