export enum View {
  HOME = 'HOME',
  SEND = 'SEND',
  QUOTE = 'QUOTE',
  TRACK = 'TRACK',
  PAYMENT = 'PAYMENT',
  CONFIRMATION = 'CONFIRMATION',
  DRIVER_DASHBOARD = 'DRIVER_DASHBOARD',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  SHIPMENTS_TO_ME = 'SHIPMENTS_TO_ME',
  SHIPMENTS_FROM_ME = 'SHIPMENTS_FROM_ME',
}

export enum AdminPage {
  OVERVIEW = 'Overview',
  ANALYTICS = 'Analytics',
  SHIPMENTS = 'Shipments',
  SHIPMENT_HISTORY = 'Shipment History',
  DRIVERS = 'Drivers',
  USERS = 'Users',
  PAYMENTS = 'Payments & Settlements',
  DISPUTES = 'Disputes',
  ROUTES_MAP = 'Routes Heatmap',
  LOGS = 'Logs',
}

export enum PackageSize {
  SMALL = 'small',
  MEDIUM = 'medium',
  LARGE = 'large',
}

export enum ShipmentStatus {
  AWAITING_DROPOFF = 'Awaiting Drop-off',
  ACCEPTED_BY_DRIVER = 'Accepted by Driver',
  IN_TRANSIT = 'In Transit',
  READY_FOR_PICKUP = 'Ready for Pickup',
  DELIVERED = 'Delivered',
  DISPUTE_RAISED = 'Dispute Raised',
  DISPUTE_RESOLVED = 'Dispute Resolved',
  CANCELED = 'Canceled',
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
  category: string;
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

export interface Vehicle {
  id: string;
  driverName: string;
  vehicleType: VehicleType;
  origin: string;
  destination: string;
  intermediateStops: string[];
  departureTime: Date;
  availableSpace: number; // Represents capacity, e.g., using a numeric value for size
  reliabilityScore: number; // A score from 0 to 100
}

export interface RouteMatch {
  vehicle: Vehicle;
  score: number; // A score from 0-100 indicating match quality
  eta: string; // Estimated time of arrival
}

export enum DriverStatus {
    PENDING = 'Pending Verification',
    VERIFIED = 'Verified',
    SUSPENDED = 'Suspended'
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
}