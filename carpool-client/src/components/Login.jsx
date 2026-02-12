import { useState } from "react";
import useForm from "./useForm";
import { useNavigate } from "react-router";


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

        try {
            const response = await fetch('http://localhost:8080/login',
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
                throw new Error(`${response.status} - ${msg ?? response.statusText}`);
            }
            setCarpoolName(formData.carpoolName);
            setFamilyName(formData.currentFamilyName);
            navigate('/Routes');
        } catch (e) {
            console.error(e);
            setError(e.message);
        }
    }

    return (
        <>
            <form onSubmit={login}>
                <input name="carpoolName" required placeholder="Carpool Name" value={formData.carpoolName} onChange={setformData} />
                <input name="currentFamilyName" required placeholder="Family Name" value={formData.currentFamilyName} onChange={setformData} />
                <input name="password" type="password" placeholder="Password" required value={formData.password} onChange={setformData} />
                <button>Login</button>
            </form>
        </>
    )
}