import { useEffect, useState } from "react";
import Login from "./Login";
import { NavLink, useOutletContext } from "react-router";
import './Authentication.css';
import { apiUrl } from '../apiUrl';

export default function Authentication() {

    const [carpoolName, setCarpoolName, familyName, setFamilyName, nextDriver, setNextDriver, description, setDescription] = useOutletContext();
    const [error, setError] = useState('');

    useEffect(() => {
        (async () => {
            try {
                const response = await fetch(`${apiUrl}/checkForSession`, {
                    method: 'GET',
                    credentials: 'include'
                });
                if (response.status === 401) return;
                if (!response.ok) {
                    throw new Error(`${response.status} - ${response.statusText}`);
                }
                const session = await response.json();
                setCarpoolName(session.carpoolName);
                setFamilyName(session.currentFamilyName);
                setNextDriver(session.nextDriver);
                setDescription(session.description);
            } catch (e) {
                console.error(e);
                setError('Unable to check your session. Please refresh or try logging in.');
            }
        })();
    }, [setCarpoolName, setFamilyName, setNextDriver, setDescription]);

    return (
        <div id="authentication">
            {error && <div className="container"><p role="alert">{error}</p></div>}
            {!carpoolName ? (
                <>
                    <section className="container hero">
                        <div className="hero-copy">
                            <span className="eyebrow">A little more together</span>
                            <h1>Better journeys <em>start together.</em></h1>
                            <p>Less coordinating, more going. Bring your people, plans, and pickups together in one thoughtfully simple place.</p>
                            <div className="hero-actions">
                                <NavLink className="button button-primary" to="/Register">Create your carpool <span className="button-arrow" aria-hidden="true">→</span></NavLink>
                                <a className="button button-secondary" href="#sign-in">Sign in</a>
                            </div>
                            <div className="hero-footnote"><span className="footnote-icon" aria-hidden="true">✦</span> Made for the people you share the ride with.</div>
                        </div>
                        <div className="hero-art" aria-hidden="true">
                            <div className="art-topline"><span>THE EVERYDAY, MADE EASIER</span><span>✳</span></div>
                            <div className="map-illustration">
                                <svg viewBox="0 0 480 340" fill="none" preserveAspectRatio="xMidYMid slice">
                                    <rect width="480" height="340" fill="#e8efe2" />
                                    <path d="M-25 74 505 244M-20 142 500 308M14-10l176 360M130-20l176 380M280-20l172 380M-20 274 500 98" stroke="#f8faf2" strokeWidth="22" />
                                    <path d="M-25 74 505 244M-20 142 500 308M14-10l176 360M130-20l176 380M280-20l172 380M-20 274 500 98" stroke="#d8e3d3" strokeWidth="1.5" />
                                    <path d="M82 246C123 220 145 242 181 211s40-91 78-95 62 34 110-12" stroke="#78a88a" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 11" />
                                    <circle cx="82" cy="246" r="13" fill="#fff" /><circle cx="82" cy="246" r="6" fill="#2f6957" />
                                    <circle cx="369" cy="104" r="20" fill="#245746" /><path d="M369 94a7 7 0 0 0-7 7c0 5 7 11 7 11s7-6 7-11a7 7 0 0 0-7-7Zm0 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" fill="#fff" />
                                    <circle cx="232" cy="160" r="18" fill="#f3b49b" /><path d="M224 160h16l-2-4h-12l-2 4Zm0 0v4m16-4v4m-13-1h.1m9.9 0h.1" stroke="#244b3e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                            <div className="art-note"><span className="art-note-icon">✳</span><span><strong>Good company,</strong><small>better commutes.</small></span><span className="art-note-arrow">↗</span></div>
                            <div className="art-caption"><span>ONE RIDE AT A TIME</span><span>MADE TO SHARE</span></div>
                        </div>
                    </section>
                    <section className="container benefits" aria-label="Carpool features">
                        <div className="benefit"><span className="benefit-icon">↗</span><div><h2>Share the drive</h2><p>Take turns and make every trip a little lighter.</p></div></div>
                        <div className="benefit"><span className="benefit-icon">▦</span><div><h2>Keep plans clear</h2><p>Know who’s driving and when, all in one place.</p></div></div>
                        <div className="benefit"><span className="benefit-icon">✳</span><div><h2>Stay in the loop</h2><p>Keep the conversation going with your group.</p></div></div>
                    </section>
                    <section id="sign-in" className="container sign-in-section">
                        <div className="sign-in-card surface">
                            <div className="sign-in-copy">
                                <span className="eyebrow">Welcome back</span>
                                <h2>Already riding together?</h2>
                                <p>Pick up right where you left off. Your carpool is waiting.</p>
                                <div className="sign-in-divider" />
                                <p>New around here? <NavLink to="/Register">Create a carpool →</NavLink></p>
                            </div>
                            <Login setCarpoolName={setCarpoolName} setFamilyName={setFamilyName} />
                        </div>
                    </section>
                </>
            ) : (
                <section className="container page dashboard">
                    <div className="dashboard-welcome">
                        <span className="eyebrow">Your carpool, all in one place</span>
                        <h1>Good to see you, <em>{familyName}.</em></h1>
                        <p>{description || `Everything you need for ${carpoolName}, ready when you are.`}</p>
                    </div>
                    <div className="dashboard-next surface">
                        <div><span className="eyebrow">Coming up next</span><h2>Your next ride</h2><p>{nextDriver?.date ? new Date(nextDriver.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : 'No upcoming ride'}</p></div>
                        <div className="next-driver"><span>YOUR DRIVER</span><strong>{nextDriver?.driver?.familyName || 'Not scheduled yet'}</strong></div>
                        <NavLink className="button button-primary" to="/Schedule">View schedule <span className="button-arrow" aria-hidden="true">→</span></NavLink>
                    </div>
                    <div className="dashboard-links">
                        <NavLink className="surface dashboard-link" to="/Routes"><span className="benefit-icon">↗</span><h2>Your route</h2><p>See where the journey takes you.</p><span>Explore routes →</span></NavLink>
                        <NavLink className="surface dashboard-link" to="/Schedule"><span className="benefit-icon">▦</span><h2>Schedule</h2><p>See what’s coming up next.</p><span>View schedule →</span></NavLink>
                        <NavLink className="surface dashboard-link" to="/MessageBoard"><span className="benefit-icon">✳</span><h2>Messages</h2><p>Catch up with your carpool.</p><span>Open messages →</span></NavLink>
                    </div>
                </section>
            )}
        </div>
    );
}
