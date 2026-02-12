import './register.css';
import { useState } from "react";
import { SearchBox } from '@mapbox/search-js-react';
import { useNavigate } from "react-router";
import CreateSchedule from "./CreateSchedule.jsx";

export default function Register() {

    const webboxToken = import.meta.env.VITE_MAPBOX_TOKEN;
    let navigate = useNavigate();
    const [success, setSuccess] = useState(false);
    const [selectedDates, setSelectedDates] = useState([new Date()]);

    const [formData, setformData] = useState({
        carpoolName: '',
        password: '',
        description: '',
        families: [{ familyName: '', familyAddress: '' }, { familyName: '', familyAddress: '' }],
        destination: '',
        destinationAddress: '',
        messages: [],
        carpoolDates: [new Date()]
    });

    const [families, setFamInputs] = useState([{ familyName: '', familyAddress: '' }, { familyName: '', familyAddress: '' }]);

    const handleAddInput = () => {
        setFamInputs([...families, {}]);
    };

    const handleFamilyNameChange = (e, index) => {
        const newFamilies = families.map((fam, famIdx) =>
            famIdx === index ?
                { ...fam, familyName: e.target.value } :
                fam
        );
        setFamInputs(newFamilies);
        setformData({ ...formData, families: families });
    };

    const handleFamilyAddressChange = (e, index) => {
        const newFamilies = families.map((fam, famIdx) =>
            famIdx === index ?
                { ...fam, familyAddress: e} 
                : fam
        );
        setFamInputs(newFamilies);
        setformData({ ...formData, families: families })
    }

    const handleAddressSelection = (index, address) => {
        const newFamilies = families.map((fam, famIdx) =>
            famIdx === index ?
                { ...fam, familyAddress: address } :
                fam
        );
        setFamInputs(newFamilies);
        setformData({ ...formData, families: families })
    }

    const handleDeleteInput = (index) => {
        const newArray = [...families];
        newArray.splice(index, 1);
        setFamInputs(newArray);
        setformData({ ...formData, families: families })
    };

    async function register(e) {

        const updatedFormData = { ...formData, carpoolDates: selectedDates };

        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8080/register', {
                method: 'POST',
                body: JSON.stringify(updatedFormData),
                headers: {
                    'content-type': 'application/json'
                },
                credentials: "include"
            })

            if (!response.ok) {
                const msg = await response.text();
                throw new Error(`${response.status} - ${msg ?? response.statusText}`);
            }

            setSuccess(true);
            setTimeout(() => {
                navigate('/');
            }, 3000);

        } catch (e) {
            console.error(e);
        }
    }

    return (
        <div>
            {!success ? (
                <div>
                    <h2>Register Your Carpool</h2>
                    <form onSubmit={register}>
                        <div className="name-password">
                            <p>Please choose a carpool name and password:</p>
                            <input name="carpoolName" required placeholder="Carpool Name" value={formData.carpoolName} onChange={e => setformData({ ...formData, carpoolName: e.target.value })} />
                            <input type="password" name="password" placeholder="Password" required value={formData.password} onChange={e => setformData({ ...formData, password: e.target.value })} />
                        </div>

                        <div className="description">
                            <p>Short Description (optional)</p>
                            <input name="description"  placeholder="Description" value={formData.description} onChange={e => setformData({ ...formData, description: e.target.value })} />
                        </div>

                        <h3>Family Information</h3>
                        {families.map((family, index) => (
                            <div key={index} className="family-info">
                                <div className="family">
                                    <input type="text" name="familyName" required placeholder="Family Name" value={families[index].familyName} onChange={(event) => handleFamilyNameChange(event, index)} />

                                    <SearchBox
                                        required
                                        accessToken={webboxToken}
                                        placeholder="Enter Family Address"
                                        value={families[index].familyAddress}
                                        onChange={(event) => handleFamilyAddressChange(event, index)}
                                        onRetrieve={(result) => handleAddressSelection(index, result.features[0].properties.full_address)}
                                    />
                                    {families.length > 1 && (
                                        <button onClick={() => handleDeleteInput(index)}>Delete Family</button>
                                    )}
                                </div>

                                {index === families.length - 1 && (
                                    <button type="button" onClick={handleAddInput}>Add Family</button>
                                )}
                            </div>
                        ))}
                        <h3>Destination Information</h3>
                        <SearchBox
                            name="destinationAddress"
                            accessToken={webboxToken}
                            placeholder="Search for a location"
                            value={formData.destinationAddress}
                            onChange={e => setformData({ ...formData, destinationAddress: e.target.value })}
                            onRetrieve={(result) => {
                                setformData({ ...formData, destinationAddress: result.features[0].properties.full_address });
                            }}
                            options={{
                                language: 'en',
                                country: 'US'
                            }}
                        />

                        <CreateSchedule selectedDates={selectedDates} setSelectedDates={setSelectedDates} />

                        <button onSubmit={register}>Create Carpool</button>
                    </form>
                    <div className="register-info">
                        <p>Welcome to OurCarpool! Please register your carpool by filling out the form above.</p>
                        <p>Make sure to provide a unique carpool name and password.</p>
                        <p>Register all families that will be part of the carpool, including their names and addresses.</p>
                        <p>Set a destination address for your carpool.</p>
                    </div>
                </div>
            ) : (
                <div className="register-success">
                    <p>Registration successful! Redirecting to login...</p>
                </div>
            )}
        </div>
    )
}