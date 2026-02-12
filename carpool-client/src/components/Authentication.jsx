import { useEffect } from "react";
import Login from "./Login";
import { NavLink, useOutletContext } from "react-router";
import './Authentication.css';

export default function Authentication() {

    const [carpoolName, setCarpoolName, familyName, setFamilyName, nextDriver, setNextDriver, description, setDescription] = useOutletContext();

    useEffect(() => {
        (async () => {
            try {
                const response = await fetch('http://localhost:8080/checkForSession', {
                    method: 'GET',
                    credentials: 'include'
                });
                if (!response.ok) {
                    throw new Error(`${response.status} - ${response.statusText}`);
                }
                const session = await response.json();
                setCarpoolName(session.carpoolName);
                setFamilyName(session.currentFamilyName);
                setNextDriver(session.nextDriver);
                setDescription(session.description);
            } catch (e) {
                console.error(e)
            }
        })();
    }, []);

    return (
        <div>

            <div id="authentication">
                <h2>Welcome to OurCarpool!- Your hub for Carpooling made easy!</h2>
                {!carpoolName ?
                    <div>
                        <h3>Please log in or <NavLink to="/register">create a new account</NavLink></h3>
                        <Login setCarpoolName={setCarpoolName} setFamilyName={setFamilyName} nextDriver={nextDriver} setNextDriver={setNextDriver} />
                    </div> : (
                        <div>
                            <h2>{carpoolName}</h2>
                            <h2>{description}</h2>
                            <h3>Welcome back {familyName}!</h3>
                            <p>Your next driver is {nextDriver?.driver?.familyName}. The next ride is {nextDriver?.date
                                ? new Date(nextDriver.date).toLocaleString(undefined, {
                                    weekday: 'long',
                                    month: 'short',
                                    day: 'numeric',
                                })
                                : 'unknown'}</p>
                        </div>
                    )}
            </div>
        </div>
    )
}
