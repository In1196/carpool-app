import React, { useEffect, useState } from 'react';
import AddMessage from "./AddMessage";
import "./messageBoard.css";
import io from 'socket.io-client';
import { NavLink, useOutletContext } from "react-router";

const socketIo = io('http://localhost:8080');

export default function MessageBoard() {
    const [messages, setMessages] = useState([]);
    const [carpoolName] = useOutletContext();

    useEffect(() => {
        (async () => {
            try {
                const response = await fetch('http://localhost:8080/messages', {
                    method: 'GET',
                    credentials: 'include'
                });
                if (!response.ok) {
                    throw new Error(`${response.status} - ${response.statusText}`);
                }
                const getMessages = await response.json();
                setMessages(getMessages);
            } catch (e) {
                console.error(e)
            }
        })();
    }, []);

    useEffect(() => {
        const handleNewMessage = message => {
            setMessages(prevMessages => [...prevMessages, message]);
        };
        socketIo.on('newMessage', handleNewMessage);

        return () => {
            socketIo.off('newMessage', handleNewMessage);
        };
    }, []);

    return (
        <>
            {carpoolName ?
                <div id="message-board">
                    <h2>Message Board</h2>
                    {messages.length === 0 && <h2>No messages yet. Be the first to post!</h2>}
                    <ul>
                        {messages.map((message, index) =>
                            <li key={index}>{message.author}: {message.body} at {message.time} {message.onlyDate}</li>
                        )}
                        <AddMessage />
                    </ul>
                </div>
                : <h2>Please <NavLink to="/login">login</NavLink> or <NavLink to="/register">create an account</NavLink> to view the Message Board</h2>
            }
        </>
    );
}