import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { DistrictProvider } from './context/DistrictContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Pages
import { WelcomePage } from './pages/WelcomePage';
import { AIChatPage } from './pages/AIChatPage';
import { SchemesPage } from './pages/SchemesPage';
import { SchemeDetailPage } from './pages/SchemeDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { AgriculturePage } from './pages/AgriculturePage';
import { FisheriesPage } from './pages/FisheriesPage';
import { GrievancePage } from './pages/GrievancePage';
import { DisasterHelpPage } from './pages/DisasterHelpPage';
import { SavedSchemesPage } from './pages/SavedSchemesPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <DistrictProvider>
          <Router>
            <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-600 selection:text-white">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<WelcomePage />} />
                  <Route path="/chat" element={<AIChatPage />} />
                  <Route path="/schemes" element={<SchemesPage />} />
                  <Route path="/schemes/:slug" element={<SchemeDetailPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/agriculture" element={<AgriculturePage />} />
                  <Route path="/fisheries" element={<FisheriesPage />} />
                  <Route path="/grievance" element={<GrievancePage />} />
                  <Route path="/disaster" element={<DisasterHelpPage />} />
                  <Route path="/saved" element={<SavedSchemesPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </Router>
        </DistrictProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
