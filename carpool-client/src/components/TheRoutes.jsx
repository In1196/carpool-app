import { useEffect } from "react";
import './TheRoutes.css';
import { useState } from "react";
import {
    APIProvider,
    Map
} from "@vis.gl/react-google-maps";
import Directions from './Directions.jsx'
import { useOutletContext } from "react-router";
import { apiUrl } from '../apiUrl';
import SignInPrompt from './SignInPrompt';

export default function TheRoutes() {
    const [carpoolName] = useOutletContext();

    const api = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const mapId = import.meta.env.VITE_MAP_ID;
    const centerPos = { lat: 43.6532, lng: -79.3832 };
    const [error, setError] = useState('');
    const [mapError, setMapError] = useState('');
    const [carpoolData, setCarpoolData] = useState(
        {
            destinationAddress: '',
            families: [],
            origin: '',
            stops: []
        }
    );

    useEffect(() => {
        if (!carpoolName) return;
        setError('');
        (async () => {
            try {
                const response = await fetch(`${apiUrl}/routes`, {
                    method: 'GET',
                    credentials: 'include'
                });
                if (!response.ok) {
                    throw new Error(response.status === 401
                        ? 'Your session has expired. Please log in again.'
                        : 'Unable to load carpool routes. Please try again.');
                }
                const results = await response.json();
                receiveData(results);
            } catch (e) {
                console.error(e);
                setError(e instanceof TypeError ? 'Unable to connect. Please try again.' : e.message);
            }
        })();
    }, [carpoolName]);

    const receiveData = (data) => {
        const stops = data.families.filter(family => family.familyName != data.currentFamilyName);
        const theOrigin = data.families.find(family => family.familyName === data.currentFamilyName);
        setCarpoolData({
            families: data.families,
            origin: theOrigin,
            stops: stops,
            destinationAddress: data.destinationAddress
        })
    }

    return (
        <div className="container page">
            <div className="page-heading"><span className="eyebrow">From here to there</span><h1>The road ahead.</h1><p>Your route and pickup stops, together in one place. Let’s make getting there the easy part.</p></div>
            {carpoolName ? (
                <div className="route-layout">
                    <div className="route-map-card surface">
                    <div className="route-map-heading"><div><span className="eyebrow">Your journey</span><h2>Route overview</h2></div><span className="route-badge">{carpoolName}</span></div>
                    {error && <p role="alert">{error}</p>}
                    {mapError && <p role="alert">{mapError}</p>}
                    <div id="map">
                    <APIProvider apiKey={api} onError={e => {
                        console.error(e);
                        setMapError('Unable to load Google Maps. Please try again.');
                    }}>
                        <Map
                            defaultCenter={centerPos}
                            defaultZoom={13}
                            mapId={mapId}
                        >
                            <Directions
                                origin={carpoolData.origin}
                                destination={carpoolData.destinationAddress}
                                stops={carpoolData.stops}
                                onError={setMapError} />
                        </Map>
                    </APIProvider>
                    </div>
                    </div>
                    <aside className="route-details surface">
                        <span className="eyebrow">The details</span>
                        <h2>Along the way</h2>
                        <p>Your pickup points and destination for this carpool.</p>
                        <div className="route-stop-list">
                            {carpoolData.origin && <div className="route-stop"><span className="route-dot" /><div><small>STARTING POINT</small><strong>{carpoolData.origin.familyName}</strong><p>{carpoolData.origin.familyAddress}</p></div></div>}
                            {carpoolData.stops.map((stop, index) => <div className="route-stop" key={index}><span className="route-dot" /><div><small>PICKUP</small><strong>{stop.familyName}</strong><p>{stop.familyAddress}</p></div></div>)}
                            {carpoolData.destinationAddress && <div className="route-stop"><span className="route-dot destination-dot" /><div><small>DESTINATION</small><strong>Here we are</strong><p>{carpoolData.destinationAddress}</p></div></div>}
                            {!error && !carpoolData.destinationAddress && <p className="route-waiting">Your route details will appear here.</p>}
                        </div>
                    </aside>
                </div>
            ) : <SignInPrompt feature="your routes" />}
        </div>
    )
}
