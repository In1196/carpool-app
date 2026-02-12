import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import MessageBoard from './components/MessageBoard.jsx';
import TheRoutes from './components/TheRoutes.jsx';
import Authentication from './components/Authentication.jsx'
import Register from './components/Register.jsx';
import Schedule from './components/Schedule.jsx';

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<App />}>
                <Route index element={<Authentication />} />

                <Route path="/Routes" element={<TheRoutes />} />
                <Route path="/Schedule" element={<Schedule />} />
                <Route path="/MessageBoard" element={<MessageBoard />} />
                <Route path="/Register" element={<Register />} />
            </Route>
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    </BrowserRouter>


)
