import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import ScrollToTop from './components/ScrollToTop';
import Footer from './components/Footer';
import Home from './pages/Home';
import Tickets from './pages/Tickets';
import Registration from './pages/Registration';
import Legal from './pages/Legal';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import StaffDashboard from './pages/StaffDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

const AppContent = () => {
  const location = useLocation();
  const isDashboard = location.pathname.includes('dashboard');

  return (
    <div className="app">
      {!isDashboard && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        
        {/* Billetterie & Pass */}
        <Route path="/tickets" element={<Tickets />} />
        <Route path="/billetterie" element={<Tickets />} />
        <Route path="/pass" element={<Tickets />} />
        
        {/* Inscription & Accréditation officielle */}
        <Route path="/registration" element={<Registration />} />
        <Route path="/inscription" element={<Registration />} />
        <Route path="/accreditation" element={<Registration />} />
        
        {/* Pages légales et institutionnelles */}
        <Route path="/legal" element={<Legal />} />
        <Route path="/mentions-legales" element={<Legal />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/politique-de-confidentialite" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/conditions-generales" element={<Terms />} />
        
        {/* Espace Staff & Administration */}
        <Route path="/login" element={<Login />} />
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/staff/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}>
              <StaffDashboard />
            </ProtectedRoute>
          } 
        />
        
        {/* Fallback de sécurité vers la page d'accueil */}
        <Route path="*" element={<Home />} />
      </Routes>
      {!isDashboard && <Footer />}
    </div>
  );
};

function App() {
  return (
    <Router>
      <ScrollToTop />
      <AppContent />
    </Router>
  );
}

export default App;
