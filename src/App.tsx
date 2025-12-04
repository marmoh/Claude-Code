// ============================================================================
// NeuroMetric - Application Principale
// Configuration du routage et structure de l'application
// ============================================================================

import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { MainLayout } from './components/layout';
import {
  Dashboard,
  PatientProfile,
  Settings,
  SessionsHistory,
} from './pages/practitioner';
import { KioskWrapper } from './pages/patient';

// ============================================================================
// Application
// ============================================================================

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          {/* Routes Praticien avec Layout */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<Dashboard />} />
            <Route path="/patient/:patientId" element={<PatientProfile />} />
            <Route path="/sessions" element={<SessionsHistory />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Route Kiosk Patient (sans Layout) */}
          <Route path="/kiosk" element={<KioskWrapper />} />

          {/* Redirection par défaut */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  );
};

export default App;
