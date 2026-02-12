import { NavLink } from 'react-router';
import './Header.css';
import Logout from "./Logout";


export default function Header({ setCarpoolName, carpoolName, setFamilyName, familyName }) {
  return (
    <>
      <header>
        <h1>OurCarpool</h1>

        <NavLink to="/">Home</NavLink> |<NavLink to="/Routes"> Routes</NavLink> | <NavLink to="/MessageBoard">Message Board</NavLink> | <NavLink to="/Schedule">Schedule </NavLink>| <NavLink to="/Register">Register New Carpool </NavLink>

        {carpoolName && <div>
          <Logout familyName={familyName} carpoolName={carpoolName} setCarpoolName={setCarpoolName} setFamilyName={setFamilyName} />
        </div>}
      </header>
    </>

  )
}