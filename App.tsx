import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { ServicesPage } from './pages/Services';
import { CalendarPage } from './pages/Calendar';
import { SettingsPage } from './pages/Settings';
import { WidgetDemo } from './pages/WidgetDemo';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<LoginPage isRegister={true} />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/services" element={<ServicesPage />} />
        <Route path="/admin/calendar" element={<CalendarPage />} />
        <Route path="/admin/settings" element={<SettingsPage />} />
        
        {/* Widget Demo Route - Simulated External Site */}
        <Route path="/widget-demo" element={<WidgetDemo />} />
      </Routes>
    </Router>
  );
}

export default App;