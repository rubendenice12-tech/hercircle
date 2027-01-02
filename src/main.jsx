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
import Details from './app/Details.jsx';
import Fiche from './app/Fiche.jsx';
import Professionals from './app/Professionals.jsx';
import Appointments from './app/Appointments.jsx';
import Resources from './app/Resources.jsx';
import Profile from './app/Profile.jsx';
import Legal from './app/Legal.jsx';
import Premium from './app/Premium.jsx';
import Violences from './app/Violences.jsx';
import Forum from './app/Forum.jsx';
import Supports from './app/Supports.jsx';
import Exercises from './app/Exercises.jsx';
import Journal from './app/Journal.jsx';
import MoodPage from './app/MoodPage.jsx';
import Help from './app/Help.jsx';
import Groups from './app/Groups.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Site />} />
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Welcome />} />
            <Route path="point" element={<Checkin />} />
            <Route path="point/precisions" element={<Details />} />
            <Route path="resume" element={<Summary />} />
            <Route path="fiche" element={<Fiche />} />
            <Route path="professionnels" element={<Professionals />} />
            <Route path="rendez-vous" element={<Appointments />} />
            <Route path="ressources" element={<Resources />} />
            <Route path="profil" element={<Profile />} />
            <Route path="premium" element={<Premium />} />
            <Route path="pma" element={<Navigate to="/app/premium" replace />} />
            <Route path="cycle" element={<Navigate to="/app/ressources?tag=regles" replace />} />
            <Route path="violences" element={<Violences />} />
            <Route path="coffre" element={<Navigate to="/app/violences" replace />} />
            <Route path="forum" element={<Forum />} />
            <Route path="accompagnements" element={<Supports />} />
            <Route path="exercices" element={<Exercises />} />
            <Route path="journal" element={<Journal />} />
            <Route path="humeur" element={<MoodPage />} />
            <Route path="aide" element={<Help />} />
            <Route path="groupes" element={<Groups />} />
            <Route path="mentions-legales" element={<Legal />} />
          </Route>
          <Route path="/mentions-legales" element={<Navigate to="/app/mentions-legales" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  </React.StrictMode>,
);
