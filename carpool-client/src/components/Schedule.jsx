import { useOutletContext } from "react-router";
import React, { useEffect, useState } from 'react';
import { isFuture, isToday,formatRelative } from "date-fns";
import { apiUrl } from '../apiUrl';
import SignInPrompt from './SignInPrompt';
import './Schedule.css';

export default function Schedule() {

    const [carpoolName] = useOutletContext();
    const [schedule, setSchedule] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!carpoolName) return;
        setError('');
        setLoading(true);
        (async () => {
            try {
                const response = await fetch(`${apiUrl}/schedule`, {
                    method: 'GET',
                    credentials: 'include'
                });
                if (!response.ok) {
                    throw new Error(response.status === 401
                        ? 'Your session has expired. Please log in again.'
                        : 'Unable to load the schedule. Please try again.');
                }
                const gotSchedule = await response.json();
                processSchedule(gotSchedule);
            } catch (e) {
                console.error(e);
                setError(e instanceof TypeError ? 'Unable to connect. Please try again.' : e.message);
            } finally {
                setLoading(false);
            }
        })();
    }, [carpoolName]);

    const processSchedule = (schedData) => {
        const filtered = schedData.schedule.filter(d=> isToday(d.date) || isFuture(d.date));
        setSchedule(filtered);
    }

    return (
        <div className="container page">
            <div className="page-heading"><span className="eyebrow">A little planning goes a long way</span><h1>Your schedule.</h1><p>All the upcoming rides and who’s behind the wheel, in one easy place.</p></div>
            {carpoolName ? (
                <section id="schedule" className="schedule-card surface">
                    <div className="panel-heading"><div><span className="eyebrow">On the calendar</span><h2>Upcoming rides</h2></div><span className="panel-badge">{carpoolName}</span></div>
                    {error && <p role="alert">{error}</p>}
                    {loading && <p className="panel-empty">Loading your schedule...</p>}
                    {!error && !loading && (schedule.length > 0 ? (
                        <ul className="schedule-list">
                            {schedule.map((item, index) => {
                                const date = new Date(item.date);
                                return <li key={index}>
                                    <div className="date-tile"><span>{date.toLocaleDateString(undefined, { month: 'short' })}</span><strong>{date.getDate()}</strong></div>
                                    <div className="ride-info"><strong>{date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</strong><span>{formatRelative(date, new Date())}</span></div>
                                    <div className="ride-driver"><span>DRIVER</span><strong>{item.driver.familyName}</strong></div>
                                </li>;
                            })}
                        </ul>
                    ) : <p className="panel-empty">No upcoming rides yet. When there’s a trip on the calendar, you’ll find it here.</p>)}
                </section>
            ) : <SignInPrompt feature="your schedule" />}
        </div>
    );
}
