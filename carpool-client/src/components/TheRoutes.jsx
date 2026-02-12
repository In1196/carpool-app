import { useEffect } from "react";
import './TheRoutes.css';
import { useState } from "react";
import {
    APIProvider,
    Map
} from "@vis.gl/react-google-maps";
import Directions from './Directions.jsx'
import { NavLink, useOutletContext } from "react-router";

export default function TheRoutes() {
    const [carpoolName] = useOutletContext();

    const api = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const mapId = import.meta.env.VITE_MAP_ID;
    const centerPos = { lat: 43.6532, lng: -79.3832 };
    const [carpoolData, setCarpoolData] = useState(
        {
            destinationAddress: '',
            families: [],
            origin: '',
            stops: []
        }
    );

    useEffect(() => {
        (async () => {
            try {
                const response = await fetch('http://localhost:8080/routes', {
                    method: 'GET',
                    credentials: 'include'
                });
                if (!response.ok) {
                    throw new Error(`${response.status} - ${response.statusText}`);
                }
                const results = await response.json();
                receiveData(results);
            } catch (e) {
                console.error(e)
            }
        })();
    }, []);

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
        <>
            {carpoolName ?
                <div id="map">
                    <APIProvider apiKey={api}>
                        <Map
                            defaultCenter={centerPos}
                            defaultZoom={13}
                            mapId={mapId}
                        >
                            <Directions
                                origin={carpoolData.origin}
                                destination={carpoolData.destinationAddress}
                                stops={carpoolData.stops} />
                        </Map>
                    </APIProvider>
                </div> : <h2>Please <NavLink to="/login">login</NavLink> or <NavLink to="/register">create an account</NavLink> to view the map</h2>
            }
        </>
    )
}
