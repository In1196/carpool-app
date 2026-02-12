import { useNavigate } from "react-router";

export default function Logout({ setCarpoolName, setFamilyName, familyName, carpoolName }) {

    let navigate = useNavigate();

    async function logout(e) {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8080/logout',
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
        }
    }

    return (
        <div>
            {carpoolName}: Logged in as {familyName}
            <button onClick={logout}>Logout</button>
            
        </div>
    )
}