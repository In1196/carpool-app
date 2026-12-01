import './register.css';
import { useState } from "react";
import { SearchBox } from '@mapbox/search-js-react';
import { useNavigate } from "react-router";
import CreateSchedule from "./CreateSchedule.jsx";
import { apiUrl } from '../apiUrl';

const searchTheme = {
    variables: {
        unit: '16px',
        padding: '14px',
        colorPrimary: '#214f43',
        colorText: '#19332e',
        border: '1px solid #dce5dc',
        borderRadius: '9px',
        boxShadow: 'none',
        fontFamily: '"Segoe UI", "Helvetica Neue", sans-serif'
    }
};

export default function Register() {

    const webboxToken = import.meta.env.VITE_MAPBOX_TOKEN;
    let navigate = useNavigate();
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);
    const [selectedDates, setSelectedDates] = useState([new Date()]);

    const [formData, setformData] = useState({
        carpoolName: '',
        password: '',
        description: '',
        destination: '',
        destinationAddress: '',
        messages: [],
        carpoolDates: [new Date()]
    });

    const [families, setFamInputs] = useState([{ familyName: '', familyAddress: '' }, { familyName: '', familyAddress: '' }]);

    const handleAddInput = () => {
        setFamInputs([...families, { familyName: '', familyAddress: '' }]);
    };

    const handleFamilyNameChange = (e, index) => {
        const newFamilies = families.map((fam, famIdx) =>
            famIdx === index ?
                { ...fam, familyName: e.target.value } :
                fam
        );
        setFamInputs(newFamilies);
    };

    const handleFamilyAddressChange = (e, index) => {
        const newFamilies = families.map((fam, famIdx) =>
            famIdx === index ?
                { ...fam, familyAddress: e} 
                : fam
        );
        setFamInputs(newFamilies);
    }

    const handleAddressSelection = (index, address) => {
        const newFamilies = families.map((fam, famIdx) =>
            famIdx === index ?
                { ...fam, familyAddress: address } :
                fam
        );
        setFamInputs(newFamilies);
    }

    const handleDeleteInput = (index) => {
        const newArray = [...families];
        newArray.splice(index, 1);
        setFamInputs(newArray);
    };

    async function register(e) {

        const updatedFormData = { ...formData, families, carpoolDates: selectedDates };

        e.preventDefault();
        setError(null);
        try {
            const response = await fetch(`${apiUrl}/register`, {
                method: 'POST',
                body: JSON.stringify(updatedFormData),
                headers: {
                    'content-type': 'application/json'
                },
                credentials: "include"
            })

            if (!response.ok) {
                const msg = await response.text();
                throw new Error(response.status === 400 || response.status === 409
                    ? msg : 'Unable to register. Please try again.');
            }

            setSuccess(true);
            setTimeout(() => {
                navigate('/');
            }, 3000);

        } catch (e) {
            console.error(e);
            setError(e instanceof TypeError ? 'Unable to connect. Please try again.' : e.message);
        }
    }

    return (
        <div className="container page">
            {!success ? (
                <div className="registration-layout">
                    <aside className="registration-intro">
                        <span className="eyebrow">Let’s get going</span>
                        <h1>Good rides start <em>here.</em></h1>
                        <p>A few details now, and a lot less back-and-forth later. Let’s set up your carpool.</p>
                        <div className="setup-guide">
                            <div><span>01</span><p><strong>The basics</strong><small>Give your carpool a name.</small></p></div>
                            <div><span>02</span><p><strong>Your people</strong><small>Add the families riding with you.</small></p></div>
                            <div><span>03</span><p><strong>The plan</strong><small>Choose a destination and dates.</small></p></div>
                        </div>
                    </aside>
                    <form className="registration-form surface" onSubmit={register}>
                        <div className="form-section">
                            <div className="section-title"><span>01</span><div><h2>The basics</h2><p>First, let’s get to know your carpool.</p></div></div>
                            <div className="form-grid">
                                <div className="field"><label htmlFor="register-name">Carpool name</label><input id="register-name" name="carpoolName" required placeholder="e.g. Morning school run" value={formData.carpoolName} onChange={e => setformData({ ...formData, carpoolName: e.target.value })} /></div>
                                <div className="field"><label htmlFor="register-password">Group password</label><input id="register-password" type="password" name="password" autoComplete="new-password" placeholder="Choose a password" required value={formData.password} onChange={e => setformData({ ...formData, password: e.target.value })} /></div>
                                <div className="field field-wide"><label htmlFor="register-description">Description <span className="optional">(optional)</span></label><input id="register-description" name="description" placeholder="What brings your group together?" value={formData.description} onChange={e => setformData({ ...formData, description: e.target.value })} /></div>
                            </div>
                        </div>
                        <div className="form-section">
                            <div className="section-title"><span>02</span><div><h2>Your people</h2><p>Add the families and their pickup addresses.</p></div></div>
                            {families.map((family, index) => (
                                <div key={index} className="family-card">
                                    <div className="family-card-heading"><strong>Family {index + 1}</strong>{families.length > 1 && <button className="remove-family" type="button" aria-label={`Remove family ${index + 1}`} onClick={() => handleDeleteInput(index)}>Remove</button>}</div>
                                    <div className="form-grid">
                                        <div className="field"><label htmlFor={`family-name-${index}`}>Family name</label><input id={`family-name-${index}`} type="text" name="familyName" required placeholder="Enter a family name" value={family.familyName} onChange={(event) => handleFamilyNameChange(event, index)} /></div>
                                        <div className="field"><span className="field-label">Pickup address</span><SearchBox theme={searchTheme} accessToken={webboxToken} placeholder="Search for an address" value={family.familyAddress} onChange={value => handleFamilyAddressChange(value, index)} onRetrieve={(result) => handleAddressSelection(index, result.features[0].properties.full_address)} /></div>
                                    </div>
                                </div>
                            ))}
                            <button className="button button-secondary add-family" type="button" onClick={handleAddInput}><span aria-hidden="true">＋</span> Add another family</button>
                        </div>
                        <div className="form-section">
                            <div className="section-title"><span>03</span><div><h2>The plan</h2><p>Where are you headed, and when?</p></div></div>
                            <div className="field"><span className="field-label">Destination address</span><SearchBox theme={searchTheme} accessToken={webboxToken} placeholder="Search for your destination" value={formData.destinationAddress} onChange={value => setformData({ ...formData, destinationAddress: value })} onRetrieve={(result) => setformData({ ...formData, destinationAddress: result.features[0].properties.full_address })} options={{ language: 'en', country: 'US' }} /></div>
                            <CreateSchedule selectedDates={selectedDates} setSelectedDates={setSelectedDates} />
                        </div>
                        {error && <p role="alert">{error}</p>}
                        <div className="form-submit"><p>Your group can sign in once your carpool is created.</p><button className="button button-primary" type="submit">Create carpool <span className="button-arrow" aria-hidden="true">→</span></button></div>
                    </form>
                </div>
            ) : (
                <div className="surface empty-state register-success" role="status">
                    <span className="eyebrow">All set</span><h2>Your carpool is ready.</h2><p>Taking you back to sign in...</p>
                </div>
            )}
        </div>
    );
}