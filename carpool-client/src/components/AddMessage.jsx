import { useState } from "react";
import './addMessage.css';
import { apiUrl } from '../apiUrl';

export default function AddMessage(){

        const [input, setInput] = useState({
            body: ''
        });
        const [error, setError] = useState(null);

        async function submit(e) {
            e.preventDefault();
            setError(null);
    
            try {
                const response = await fetch(`${apiUrl}/messages`, {
                    method: 'POST',
                    body: JSON.stringify(input),
                    headers: {
                        'content-type': 'application/json'
                    },
                    credentials: 'include'
                });
    
                if (!response.ok) {
                    const msg = await response.text();
                    throw new Error(response.status === 400 || response.status === 401
                        ? msg : 'Unable to send the message. Please try again.');
                };
               setInput({body: ''});

    
            } catch (e) {
                console.error(e);
                setError(e instanceof TypeError ? 'Unable to connect. Please try again.' : e.message);
            }
        };

    return(
         <form className="message-compose" onSubmit={submit}>
            <label htmlFor="message-body">Share an update</label>
            <div className="message-compose-row">
                <input id="message-body" name='body' required maxLength={2000} value={input.body} onChange={e => setInput({body: e.target.value})} placeholder="Write a message to your carpool..." />
                <button className="button button-primary" type="submit">Send <span aria-hidden="true">→</span></button>
            </div>
            {error && <p role="alert">{error}</p>}
        </form>
    )
}