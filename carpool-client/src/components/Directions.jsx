import { useEffect, useState } from 'react';
import {
    APIProvider,
    Map,
    useMapsLibrary,
    useMap,
} from "@vis.gl/react-google-maps";

export default function Directions({ origin, stops, destination, onError }) {
    const map = useMap();
    const routesLibrary = useMapsLibrary("routes");
    const [directionsService, setDirectionsService] = useState();
    const [directionsRenderer, setDirectionsRenderer] = useState();
    const [routes, setRoutes] = useState([]);

    useEffect(() => {
        if (!routesLibrary || !map) return;
        setDirectionsService(new routesLibrary.DirectionsService());
        setDirectionsRenderer(new routesLibrary.DirectionsRenderer({ map }));
    }, [routesLibrary, map]);

    useEffect(() => {
        if (!directionsService || !directionsRenderer|| !origin ||!destination ) return;
        let cancelled = false;
        directionsService.route({
            origin: origin.familyAddress,
            destination: destination,
            waypoints: stops.map(stop => ({ location: stop.familyAddress, stopover: false })),
            travelMode: google.maps.TravelMode.DRIVING,
            provideRouteAlternatives: true 
        }).then(response => {
            if (cancelled) return;
            onError('');
            directionsRenderer.setDirections(response);
            setRoutes(response.routes);
            if (response.routes[0] && response.routes[0].bounds) {
                map.fitBounds(response.routes[0].bounds);
            }
        }).catch(error => {
            if (cancelled) return;
            console.error(error);
            onError('Unable to load directions. Please try again.');
        });
        return () => { cancelled = true; };
    }, [directionsService, directionsRenderer, origin, destination, stops, map, onError]);

    return null;
}