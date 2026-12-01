import { NavLink } from 'react-router';
import './Header.css';
import Logout from "./Logout";


export default function Header({ setCarpoolName, carpoolName, setFamilyName, familyName }) {
  return (
      <header className="site-header">
        <div className="container header-inner">
          <NavLink className="brand" to="/" aria-label="OurCarpool home">
            <span className="brand-mark" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M4.5 14.5h15l-1.6-4.3a2 2 0 0 0-1.9-1.3H8a2 2 0 0 0-1.9 1.3L4.5 14.5Zm0 0v3m15-3v3M7 17.5h.01m9.99 0h.01M7 6.5h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>ourcarpool<span style={{ color: '#81a995' }}>.</span></span>
          </NavLink>
          <nav className="main-nav" aria-label="Main navigation">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/Routes">Routes</NavLink>
            <NavLink to="/Schedule">Schedule</NavLink>
            <NavLink to="/MessageBoard">Messages</NavLink>
          </nav>
          <div className="header-action">
          {carpoolName ?
          <Logout familyName={familyName} carpoolName={carpoolName} setCarpoolName={setCarpoolName} setFamilyName={setFamilyName} />
            : <NavLink className="button button-primary" to="/Register">Start a carpool <span aria-hidden="true">↗</span></NavLink>}
          </div>
        </div>
      </header>
  )
}