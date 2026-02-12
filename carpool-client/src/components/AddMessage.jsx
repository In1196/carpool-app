import { useState } from "react";
import './addMessage.css';

export default function AddMessage(){

        const [input, setInput] = useState({
            body: ''
        });

        async function submit(e) {
            e.preventDefault();
    
            try {
                const response = await fetch('http://localhost:8080/messages', {
                    method: 'POST',
                    body: JSON.stringify(input),
                    headers: {
                        'content-type': 'application/json'
                    },
                    credentials: 'include'
                });
    
                if (!response.ok) {
                    const msg = await response.text();
                    throw new Error(`${response.status} - ${msg ?? response.statusText}`);
                };
               setInput({body: ''});

    
            } catch (e) {
                console.error(e);    
            }
        };

    return(
         <form onSubmit={submit}>
            <label >
                <input name='body' required  size="100" value={input.body} onChange={e => setInput({body: e.target.value})} placeholder="Add Message"/>
            </label>
            <button>Send</button>
        </form>
    )
}