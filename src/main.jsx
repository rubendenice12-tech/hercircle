import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './styles.css';
import { StoreProvider } from './lib/store.jsx';
import Site from './site/Site.jsx';
import AppLayout from './app/AppLayout.jsx';
import Welcome from './app/Welcome.jsx';
import Checkin from './app/Checkin.jsx';
import Summary from './app/Summary.jsx';
import Fiche from './app/Fiche.jsx';
import Professionals from './app/Professionals.jsx';
import Appointments from './app/Appointments.jsx';
import Resources from './app/Resources.jsx';
import Profile from './app/Profile.jsx';
import Legal from './app/Legal.jsx';
import Pma from './app/Pma.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Site />} />
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Welcome />} />
            <Route path="point" element={<Checkin />} />
            <Route path="resume" element={<Summary />} />
            <Route path="fiche" element={<Fiche />} />
            <Route path="professionnels" element={<Professionals />} />
            <Route path="rendez-vous" element={<Appointments />} />
            <Route path="ressources" element={<Resources />} />
            <Route path="profil" element={<Profile />} />
            <Route path="pma" element={<Pma />} />
            <Route path="mentions-legales" element={<Legal />} />
          </Route>
          <Route path="/mentions-legales" element={<Navigate to="/app/mentions-legales" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  </React.StrictMode>,
);
