import { NavLink, useOutletContext } from "react-router";
import React, { useEffect, useState } from 'react';
import { isFuture, isToday,formatRelative } from "date-fns";

export default function Schedule() {

    const [carpoolName] = useOutletContext();
    const [schedule, setSchedule] = useState([]);

    useEffect(() => {
        (async () => {
            try {
                const response = await fetch('http://localhost:8080/schedule', {
                    method: 'GET',
                    credentials: 'include'
                });
                if (!response.ok) {
                    throw new Error(`${response.status} - ${response.statusText}`);
                }
                const gotSchedule = await response.json();
                processSchedule(gotSchedule);
            } catch (e) {
                console.error(e)
            }
        })();
    }, []);

    const processSchedule = (schedData) => {
        const filtered = schedData.schedule.filter(d=> isToday(d.date) || isFuture(d.date));
        setSchedule(filtered);
    }

    return (
        <div>
            <h1>Under Construction</h1>
            {carpoolName ?
                <div id="schedule">
                    <h2>Schedule</h2>
                   <p>
                    {schedule.length > 0 ? (
                        <ul>
                            {schedule.map((item, index) => (
                                <li key={index}>{formatRelative(new Date(item.date), new Date())}: {item.driver.familyName}</li>
                            ))}
                        </ul>
                    ) : (
                        <p>No upcoming events</p>
                    )}
                   </p>
                </div>
                : <h2>Please <NavLink to="/login">login</NavLink> or <NavLink to="/register">create an account</NavLink> to view the Schedule</h2>
            }
        </div>
    );
}
