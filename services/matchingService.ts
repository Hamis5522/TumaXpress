import { Shipment, Urgency, PackageSize } from '../types';

/**
 * Finds the route and the positions of an origin and destination within that route.
 * @param origin The starting town.
 * @param destination The ending town.
 * @param majorRoutes The major routes for the current country.
 * @returns An object with the route array and the indices of origin and destination, or null if not found.
 */
const getRouteInfo = (origin: string, destination: string, majorRoutes: string[][]) => {
    for (const route of majorRoutes) {
        const originIndex = route.indexOf(origin);
        const destIndex = route.indexOf(destination);
        // This simple check works for bi-directional travel along a defined corridor.
        if (originIndex !== -1 && destIndex !== -1) {
            return { route, originIndex, destIndex };
        }
    }
    return null;
};

/**
 * Calculates a match score for a given shipment against a driver's intended route.
 * This function simulates the core logic of the TumaXpress matching engine.
 *
 * @param shipment The shipment to be matched.
 * @param driverOrigin The driver's starting point.
 * @param driverDestination The driver's final destination.
 * @param majorRoutes The major routes for the current country.
 * @returns A match score from 0 to 100.
 */
export const calculateMatchScoreForDriver = (
    shipment: Shipment,
    driverOrigin: string,
    driverDestination: string,
    majorRoutes: string[][]
): number => {
    let score = 0;

    // --- Input Signals & Matching Rules ---

    // 1. Route Compatibility & Detour Threshold
    // This simulation uses predefined major routes. A shipment is considered a good match (0% detour)
    // if its origin and destination fall sequentially within the driver's own path.
    // A real-world app would use a mapping API (like Google Maps Directions) to calculate the actual
    // detour distance and time, rejecting matches above a threshold (e.g., 15%).

    const driverRouteInfo = getRouteInfo(driverOrigin, driverDestination, majorRoutes);
    const shipmentRouteInfo = getRouteInfo(shipment.origin, shipment.destination, majorRoutes);
    
    // If either route is not a major, recognized corridor, we can't match it in this simulation.
    if (!driverRouteInfo || !shipmentRouteInfo) return 0;

    // The shipment must be on the same major route as the driver.
    if (driverRouteInfo.route !== shipmentRouteInfo.route) return 0;

    const isDriverMovingForward = driverRouteInfo.originIndex < driverRouteInfo.destIndex;
    
    // Check if the shipment's start and end points are contained within the driver's path.
    const isShipmentOnPath = isDriverMovingForward
        ? (shipmentRouteInfo.originIndex >= driverRouteInfo.originIndex && shipmentRouteInfo.destIndex <= driverRouteInfo.destIndex)
        : (shipmentRouteInfo.originIndex <= driverRouteInfo.originIndex && shipmentRouteInfo.destIndex >= driverRouteInfo.destIndex);

    if (!isShipmentOnPath) return 0;

    // Base score for a perfect, no-detour match.
    score += 80;

    // 2. Priority Rules for Urgent Shipments
    // Express shipments get a score bonus to make them more attractive to drivers.
    if (shipment.urgency === Urgency.EXPRESS) {
        score += 15;
    }
    
    // 3. Available Space & Package Size
    // In a real app, we would filter out vehicles with insufficient space. Here, we give a small bonus
    // for smaller packages, which are generally easier to handle.
    // `vehicle.availableSpace >= packageToNumericSize(shipment.packageDetails.size)`
    switch (shipment.packageDetails.size) {
        case PackageSize.SMALL:
            score += 5;
            break;
        case PackageSize.MEDIUM:
            score += 2;
            break;
    }

    // 4. Driver Reliability Score (Input Signal)
    // A sender-facing algorithm would use this. For example:
    // `if (driver.reliabilityScore < 70) continue;`
    // It's less relevant for the driver's own dashboard view.

    return Math.min(100, Math.round(score));
};