import { useNavigate } from "react-router";
import { useState } from "react";
import { apiUrl } from '../apiUrl';

export default function Logout({ setCarpoolName, setFamilyName, familyName, carpoolName }) {

    let navigate = useNavigate();
    const [error, setError] = useState('');

    async function logout(e) {
        e.preventDefault();
        setError('');
        try {
            const response = await fetch(`${apiUrl}/logout`,
                {
                    method: 'POST',
                    credentials: 'include'
                });

            if (!response.ok) {
                throw new Error(`${response.status} - ${response.statusText}`);
            }
            setCarpoolName('');
            setFamilyName();
            navigate('/');
        } catch (e) {
            console.error(e);
            setError('Unable to log out. Please try again.');
        }
    }

    return (
        <div className="account">
            <div className="account-name">{carpoolName}<span>{familyName}</span></div>
            <button onClick={logout}>Logout</button>
            {error && <p className="account-error" role="alert">{error}</p>}
            
        </div>
    )
}