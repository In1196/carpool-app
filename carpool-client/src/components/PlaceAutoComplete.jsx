import { useEffect, useRef } from "react";

export default function PlaceAutocomplete({ apiKey, onPlaceChanged }) {

    const ref = useRef();

    useEffect(() => {
        if (!window.google) {
            const script = document.createElement("script");
            script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&loading=async`;
            script.async = true;
            script.onload = () => {
                if (window.google && ref.current) {
                    const autocomplete = new window.google.maps.places.PlaceAutocompleteElement({
                        componentRestrictions: { country: 'us' }
                    });
                    ref.current.appendChild(autocomplete);
                    autocomplete.addEventListener("gmp-placechange", (e) => {
                        onPlaceChanged && onPlaceChanged(e.target.value);
                    });
                }
            };
            document.body.appendChild(script);
        } else if (window.google && ref.current) {
            const autocomplete = new window.google.maps.places.PlaceAutocompleteElement({
                componentRestrictions: { country: 'us' }
            });
            ref.current.appendChild(autocomplete);
            autocomplete.addEventListener("gmp-placechange", (e) => {
                onPlaceChanged && onPlaceChanged(e.target.value);
            });
        }
    }, [apiKey, onPlaceChanged]);

  return <div ref={ref} className="place-autocomplete" />;              
}