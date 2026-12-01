import { useState } from 'react'
import './App.css'
import Header from './components/Header'
import { Outlet } from 'react-router'


function App() {
  const [carpoolName, setCarpoolName] = useState();
  const [familyName, setFamilyName] = useState();
  const [nextDriver, setNextDriver] = useState();
  const [description, setDescription] = useState();


  return (
    <div className="app-shell">
      <Header setCarpoolName={setCarpoolName} carpoolName={carpoolName} setFamilyName={setFamilyName} familyName={familyName} />
      <main className="site-main">
        <Outlet context={[carpoolName, setCarpoolName, familyName, setFamilyName, nextDriver, setNextDriver, description, setDescription]} />
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <strong>OurCarpool</strong>
          <span>Better journeys, together.</span>
          <span>Made for the everyday.</span>
        </div>
      </footer>
    </div>
  )
}

export default App
