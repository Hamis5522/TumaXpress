import React, { useState, useEffect, useRef } from 'react';

const DriverLocationTracker: React.FC = () => {
    const [location, setLocation] = useState<GeolocationCoordinates | null>(null);
    const [error, setError] = useState<string | null>(null);
    const watchIdRef = useRef<number | null>(null);

    useEffect(() => {
        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser.");
            return;
        }

        const handleSuccess = (position: GeolocationPosition) => {
            setLocation(position.coords);
            setError(null);
            // In a real app, you would send this location data to your backend here.
            // Example: `fetch('/api/update-driver-location', { method: 'POST', body: JSON.stringify(position.coords) })`
        };

        const handleError = (error: GeolocationPositionError) => {
            setError(`Error getting location: ${error.message}`);
        };

        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
        };

        watchIdRef.current = navigator.geolocation.watchPosition(handleSuccess, handleError, options);

        // Cleanup function to stop watching location when the component unmounts
        return () => {
            if (watchIdRef.current) {
                navigator.geolocation.clearWatch(watchIdRef.current);
            }
        };
    }, []);

    return (
        <div className="bg-primary-light/50 border border-primary/20 rounded-lg p-4">
            <h3 className="font-bold text-primary-text mb-2">Live Location Status</h3>
            {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
            {location ? (
                <div className="text-sm text-slate-700 font-mono grid grid-cols-2 gap-x-4">
                    <span>Lat: {location.latitude.toFixed(5)}</span>
                    <span>Lon: {location.longitude.toFixed(5)}</span>
                    <span>Speed: {location.speed ? `${(location.speed * 3.6).toFixed(2)} km/h` : 'N/A'}</span>
                    <span>Accuracy: {location.accuracy.toFixed(0)}m</span>
                </div>
            ) : (
                !error && <p className="text-sm text-slate-600">Attempting to get your location...</p>
            )}
             <p className="text-xs text-slate-500 mt-3">
                <strong>Note:</strong> Location tracking only works when this page is open and active in your browser.
            </p>
        </div>
    );
};

export default DriverLocationTracker;