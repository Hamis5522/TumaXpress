
export enum View {
  HOME = 'HOME',
  SEND = 'SEND',
  QUOTE = 'QUOTE',
  TRACK = 'TRACK',
  PAYMENT = 'PAYMENT',
  CONFIRMATION = 'CONFIRMATION',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  SHIPMENTS_TO_ME = 'SHIPMENTS_TO_ME',
  SHIPMENTS_FROM_ME = 'SHIPMENTS_FROM_ME',
  FRAUD_AWARENESS = 'FRAUD_AWARENESS',
  LEGAL_NOTICE = 'LEGAL_NOTICE',
  EULA = 'EULA',
  PRIVACY_STATEMENT = 'PRIVACY_STATEMENT',
  DISPUTE_RESOLUTION = 'DISPUTE_RESOLUTION',
  HELP_CENTER = 'HELP_CENTER',
  LEGAL_HUB = 'LEGAL_HUB',
}

export enum AdminPage {
  OVERVIEW = 'Overview',
  ANALYTICS = 'Analytics',
  SHIPMENTS = 'Shipments',
  SHIPMENT_HISTORY = 'Shipment History',
  USERS = 'Users',
  PAYMENTS = 'Payments & Settlements',
  DISPUTES = 'Disputes',
  LOST_AND_FOUND = 'Lost & Found',
  ROUTES_MAP = 'Routes Heatmap',
  LOCATIONS = 'Locations',
  LOGS = 'Logs',
}

export enum PackageSize {
  SMALL = 'small',
  MEDIUM = 'medium',
  LARGE = 'large',
}

export enum PackageCategory {
    DOCUMENT = 'Document',
    ELECTRONICS = 'Electronics',
    CLOTHES = 'Clothes',
    FOOD_PERISHABLES = 'Food/Perishables',
    FRAGILE_ITEMS = 'Fragile Items',
    HEAVY_ITEMS = 'Heavy Items',
    BULKY_CARGO = 'Bulky Cargo',
}

export enum ShipmentStatus {
  AWAITING_DROPOFF = 'Awaiting Drop-off',
  PROCESSING = 'Processing',
  IN_TRANSIT = 'In Transit',
  READY_FOR_PICKUP = 'Ready for Pickup',
  DELIVERED = 'Delivered',
  DISPUTE_RAISED = 'Dispute Raised',
  DISPUTE_RESOLVED = 'Dispute Resolved',
  CANCELED = 'Canceled',
  LOST = 'Lost',
}

export enum Urgency {
  STANDARD = 'Standard',
  EXPRESS = 'Express',
}

export enum PaymentStatus {
    PENDING = 'Pending Payment',
    ESCROW = 'Paid - In Escrow',
    RELEASED = 'Payout Released',
    DISPUTED = 'Payment Held',
    REFUNDED = 'Refunded',
}

export enum VehicleType {
    TAXI = 'Taxi',
    BUS = 'Bus',
    BODA_BODA = 'Boda Boda',
    TRUCK = 'Truck',
}

export enum DeliveryType {
    SERVICE_POINT = 'Service Point',
    HOME_DELIVERY = 'Home Delivery',
}

export interface PackageDetails {
  description: string;
  size: PackageSize;
  isFragile: boolean;
  category: PackageCategory;
  packagingSuggestion: string;
  price: number;
}

export interface Address {
    street: string;
    details: string; // e.g., Apartment number, landmark
}

export interface PersonDetails {
  name: string;
  phone: string;
  address?: Address;
}

export interface Shipment {
  trackingId: string;
  pickupCode: string;
  sender: PersonDetails;
  receiver: PersonDetails;
  origin: string;
  destination: string;
  deliveryType: DeliveryType;
  packageDetails: PackageDetails;
  status: ShipmentStatus;
  createdAt: Date;
  urgency: Urgency;
  paymentStatus: PaymentStatus;
  vehicleType?: VehicleType;
  country: Country;
  senderId?: string;
}

export interface AnalyzedPackageDetails {
  size: PackageSize;
  isFragile: boolean;
  category: string;
  packagingSuggestion: string;
}

export enum LogType {
    INFO = 'INFO',
    WARN = 'WARN',
    ERROR = 'ERROR',
    SUCCESS = 'SUCCESS'
}

export interface LogEntry {
    id: number;
    timestamp: Date;
    type: LogType;
    message: string;
}

export enum UserRole {
    SENDER = 'Sender',
    DRIVER = 'Driver',
    SUPPORT_AGENT = 'Support Agent',
    ADMIN = 'Admin',
    SUPER_ADMIN = 'Super Admin',
}

export enum DriverStatus {
    PENDING = 'Pending',
    VERIFIED = 'Verified',
    SUSPENDED = 'Suspended',
    PENDING_SUSPENSION = 'Pending Suspension'
}

export interface Driver {
    id: string;
    name: string;
    phone: string;
    vehicleType: VehicleType;
    licensePlate: string;
    status: DriverStatus;
    createdAt: Date;
    country: Country;
    idPhotoUrl?: string;
    driverPhotoUrl?: string;
}

export enum Country {
    UGANDA = 'Uganda',
    KENYA = 'Kenya',
    TANZANIA = 'Tanzania',
    RWANDA = 'Rwanda',
    DRC = 'Congo (DRC)',
    ETHIOPIA = 'Ethiopia',
    SOMALIA = 'Somalia',
    SOUTH_SUDAN = 'South Sudan',
    BURUNDI = 'Burundi',
    NIGERIA = 'Nigeria',
    GHANA = 'Ghana',
}

export enum Language {
    ENGLISH = 'en',
    SWAHILI = 'sw',
    LUGANDA = 'lg',
    FRENCH = 'fr',
}


export interface User {
    id: string;
    email: string;
    password: string;
    name: string;
    phone: string;
    role: UserRole;
    isVerified: boolean;
    assignedTown?: string;
    country: Country;
    preferredLanguage?: Language;
}

export interface ServicePoint {
    id: string;
    town: string;
    name: string;
    address: string;
    phone: string;
    country: Country;
}

// --- Lost and Found System Types ---

export enum LostReportStatus {
    OPEN = 'Open',
    ITEM_FOUND = 'Item Found',
    CLOSED = 'Closed', // Case resolved without finding item
}

export enum FoundReportStatus {
    UNCLAIMED = 'Unclaimed',
    CLAIMED = 'Claimed',
    DISPOSED = 'Disposed',
}

export interface LostItemReport {
    id: string;
    shipment: Shipment;
    reportedById: string;
    reportedAt: Date;
    lastKnownLocation: string;
    status: LostReportStatus;
}

export interface FoundItemReport {
    id: string;
    foundById: string; // Admin ID
    foundAtLocation: string; // Town/Service Point name
    foundAt: Date;
    description: string;
    photoUrl: string; // base64
    status: FoundReportStatus;
    linkedLostReportId?: string;
}

export interface MatchResult {
    foundItemId: string;
    confidenceScore: number;
    reasoning: string;
}