import React, { useEffect, useState } from 'react';
import AddMessage from "./AddMessage";
import "./messageBoard.css";
import io from 'socket.io-client';
import { useOutletContext } from "react-router";
import { apiUrl } from '../apiUrl';
import SignInPrompt from './SignInPrompt';

export default function MessageBoard() {
    const [messages, setMessages] = useState([]);
    const [loadError, setLoadError] = useState('');
    const [socketError, setSocketError] = useState('');
    const [loading, setLoading] = useState(false);
    const [carpoolName] = useOutletContext();

    useEffect(() => {
        if (!carpoolName) return;
        setLoadError('');
        setLoading(true);
        (async () => {
            try {
                const response = await fetch(`${apiUrl}/messages`, {
                    method: 'GET',
                    credentials: 'include'
                });
                if (!response.ok) {
                    throw new Error(response.status === 401
                        ? 'Your session has expired. Please log in again.'
                        : 'Unable to load messages. Please try again.');
                }
                const getMessages = await response.json();
                setMessages(getMessages);
            } catch (e) {
                console.error(e);
                setLoadError(e instanceof TypeError ? 'Unable to connect. Please try again.' : e.message);
            } finally {
                setLoading(false);
            }
        })();
    }, [carpoolName]);

    useEffect(() => {
        if (!carpoolName) return;

        const socketIo = io(new URL(apiUrl).origin, { withCredentials: true });
        const handleNewMessage = message => {
            setMessages(prevMessages => [...prevMessages, message]);
        };
        socketIo.on('newMessage', handleNewMessage);
        socketIo.on('connect', () => setSocketError(''));
        socketIo.on('connect_error', () => setSocketError('Live updates are unavailable. Please check your connection or log in again.'));
        socketIo.on('disconnect', () => setSocketError('Live updates are disconnected. Please log in again if they do not reconnect.'));

        return () => {
            socketIo.disconnect();
        };
    }, [carpoolName]);

    return (
        <div className="container page">
            <div className="page-heading"><span className="eyebrow">Keep everyone in the loop</span><h1>Good conversations<br />go places.</h1><p>A little space for your carpool to share updates, make plans, and stay connected.</p></div>
            {carpoolName ? (
                <section id="message-board" className="message-panel surface">
                    <div className="message-heading"><div><span className="eyebrow">Your carpool</span><h2>Group messages</h2></div><span className="message-group">{carpoolName}</span></div>
                    {loadError && <p role="alert">{loadError}</p>}
                    {socketError && <p role="alert">{socketError}</p>}
                    {loading && <p className="message-empty">Loading your messages...</p>}
                    {!loading && !loadError && messages.length === 0 && <p className="message-empty">No messages yet. Start the conversation with your carpool.</p>}
                    <ul className="message-list">
                        {messages.map((message, index) =>
                            <li key={index}>
                                <span className="message-avatar" aria-hidden="true">{(message.author || '?').slice(0, 1).toUpperCase()}</span>
                                <div className="message-content"><div className="message-meta"><strong>{message.author}</strong><span>{message.onlyDate} {message.time}</span></div><p>{message.body}</p></div>
                            </li>
                        )}
                    </ul>
                    <AddMessage />
                </section>
            ) : <SignInPrompt feature="your group messages" />}
        </div>
    );
}