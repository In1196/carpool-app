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
    <>
      <Header setCarpoolName={setCarpoolName} carpoolName={carpoolName} setFamilyName={setFamilyName} familyName={familyName} />
      <Outlet context={[carpoolName, setCarpoolName, familyName, setFamilyName, nextDriver, setNextDriver, description, setDescription]} />
    </>
  )
}

export default App
