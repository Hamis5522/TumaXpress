import { Shipment, ShipmentStatus, Urgency } from '../types';

const AVERAGE_SPEED_KPH = 60;

// Fallback data in case the "live" API fails.
const HISTORICAL_TRAVEL_TIMES: Record<string, number> = {
  'Kampala-Jinja': 2.5,
  'Kampala-Mbarara': 5,
  'Kampala-Masaka': 3,
  'Jinja-Mbale': 3.5,
  'Mbarara-Kabale': 2,
  'Nairobi-Mombasa': 8,
  'Nairobi-Nakuru': 2.5,
  'Dar es Salaam-Dodoma': 7,
};

/**
 * Simulates a call to an external API like Google Maps Directions.
 * In a real application, this would be a genuine fetch() call.
 * @param origin The starting town.
 * @param destination The ending town.
 * @param townDistances The distance matrix for the current country.
 * @returns A promise that resolves with the travel time in hours.
 */
const simulateMapsAPI = (origin: string, destination: string, townDistances: Record<string, Record<string, number>>): Promise<number> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulate network failure 20% of the time to test the fallback.
            if (Math.random() < 0.2) {
                return reject(new Error("Network error: Could not connect to maps service."));
            }
            
            const getDistance = (from: string, to: string) => {
                return townDistances[from]?.[to];
            }

            const distance = getDistance(origin, destination) || getDistance(destination, origin);

            if (distance) {
                const timeInHours = distance / AVERAGE_SPEED_KPH;
                resolve(timeInHours);
            } else {
                // If direct distance is not found, reject to trigger fallback.
                reject(new Error("Route not found in distance matrix."));
            }
        }, 300 + Math.random() * 400); // Simulate network latency
    });
};

/**
 * Gets the estimated time of arrival for a route.
 * It first tries a simulated live API and falls back to historical data on failure.
 * @param origin The starting town.
 * @param destination The ending town.
 * @param townDistances The distance matrix for the current country.
 * @returns A formatted string with the ETA.
 */
export const getETA = async (origin: string, destination: string, townDistances: Record<string, Record<string, number>>): Promise<string> => {
    try {
        const hours = await simulateMapsAPI(origin, destination, townDistances);
        if (hours < 1) {
          return `${Math.round(hours * 60)} mins (Live)`;
        }
        return `${hours.toFixed(1)} hours (Live)`;
    } catch (error) {
        console.warn((error as Error).message, "Using fallback ETA.");
        const key = `${origin}-${destination}`;
        const reverseKey = `${destination}-${origin}`;
        const hours = HISTORICAL_TRAVEL_TIMES[key] || HISTORICAL_TRAVEL_TIMES[reverseKey];
        if (hours) {
            return `${hours.toFixed(1)} hours (Est.)`;
        }
        return "Unavailable";
    }
};

/**
 * Calculates a user-friendly estimated delivery date and time for a shipment.
 * @param shipment The shipment object.
 * @param townDistances The distance matrix for the current country.
 * @returns A promise that resolves to a formatted string with the delivery estimate.
 */
export const getEstimatedDeliveryTime = async (shipment: Shipment, townDistances: Record<string, Record<string, number>>): Promise<string> => {
    switch (shipment.status) {
        case ShipmentStatus.DELIVERED:
            return 'Delivered successfully';
        case ShipmentStatus.READY_FOR_PICKUP:
            return 'Ready for pickup at destination';
        case ShipmentStatus.CANCELED:
            return 'Shipment was canceled';
        case ShipmentStatus.DISPUTE_RAISED:
        case ShipmentStatus.DISPUTE_RESOLVED:
            return 'Estimate paused due to dispute';
        default:
            // Continue to calculation for active shipments
    }

    try {
        const hours = await simulateMapsAPI(shipment.origin, shipment.destination, townDistances);
        const deliveryDate = new Date(shipment.createdAt);

        // Add a buffer for drop-off and handling. Less for express.
        const handlingHours = shipment.urgency === Urgency.EXPRESS ? 1 : 4;
        
        deliveryDate.setHours(deliveryDate.getHours() + handlingHours + hours);

        // Simple check to push delivery to the next day if it's late
        if (deliveryDate.getHours() > 18) { // After 6 PM
            deliveryDate.setDate(deliveryDate.getDate() + 1);
            deliveryDate.setHours(10); // Arrives next morning at 10 AM
        }

        return `By ${deliveryDate.toLocaleDateString(undefined, { weekday: 'long', hour: 'numeric', minute: 'numeric' })}`;
    } catch (error) {
        const key = `${shipment.origin}-${shipment.destination}`;
        const reverseKey = `${shipment.destination}-${shipment.origin}`;
        const hours = HISTORICAL_TRAVEL_TIMES[key] || HISTORICAL_TRAVEL_TIMES[reverseKey];
        if (hours) {
            const deliveryDate = new Date(shipment.createdAt);
            const handlingHours = 4;
            deliveryDate.setHours(deliveryDate.getHours() + handlingHours + hours);
             if (deliveryDate < new Date()) {
                deliveryDate.setDate(new Date().getDate() + 1);
            }
            return `Approx. ${deliveryDate.toLocaleDateString(undefined, { weekday: 'long' })}`;
        }
        return "Estimate unavailable";
    }
};
