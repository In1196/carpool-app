import { useState } from "react";
import useForm from "./useForm";
import { useNavigate } from "react-router";
import { apiUrl } from '../apiUrl';


export default function Login({ setCarpoolName, setFamilyName }) {
    let navigate = useNavigate();

    const [formData, setformData] = useForm({
        currentFamilyName: '',
        password: '',
        carpoolName: ''
    });

    const [error, setError] = useState(null);

    async function login(e) {
        e.preventDefault();
        setError(null);

        try {
            const response = await fetch(`${apiUrl}/login`,
                {
                    method: 'POST',
                    body: JSON.stringify(formData),
                    headers: {
                        'content-type': 'application/json'
                    },
                    credentials: 'include'
                });

            if (!response.ok) {
                const msg = await response.text();
                throw new Error(response.status === 400 || response.status === 401
                    ? msg : 'Unable to log in. Please try again.');
            }
            setCarpoolName(formData.carpoolName);
            setFamilyName(formData.currentFamilyName);
            navigate('/Routes');
        } catch (e) {
            console.error(e);
            setError(e instanceof TypeError ? 'Unable to connect. Please try again.' : e.message);
        }
    }

    return (
            <form className="login-form" onSubmit={login}>
                <div className="field">
                    <label htmlFor="login-carpool">Carpool name</label>
                    <input id="login-carpool" name="carpoolName" required placeholder="Your carpool name" value={formData.carpoolName} onChange={setformData} />
                </div>
                <div className="field">
                    <label htmlFor="login-family">Family name</label>
                    <input id="login-family" name="currentFamilyName" required placeholder="Your family name" value={formData.currentFamilyName} onChange={setformData} />
                </div>
                <div className="field">
                    <label htmlFor="login-password">Password</label>
                    <input id="login-password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required value={formData.password} onChange={setformData} />
                </div>
                {error && <p role="alert">{error}</p>}
                <button className="button button-primary" type="submit">Sign in to your carpool <span className="button-arrow" aria-hidden="true">→</span></button>
            </form>
    )
}