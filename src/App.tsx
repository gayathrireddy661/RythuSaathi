import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CompareBar } from './components/CompareModal';
import { VoiceAssistant } from './components/VoiceAssistant';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { SchemesPage } from './pages/SchemesPage';
import { SchemeDetailsPage } from './pages/SchemeDetailsPage';
import { EligibilityPage } from './pages/EligibilityPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { GuidePage } from './pages/GuidePage';
import { AssistantPage } from './pages/AssistantPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AgentPage } from './pages/AgentPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-cream-50">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/schemes" element={<SchemesPage />} />
              <Route path="/schemes/:slug" element={<SchemeDetailsPage />} />
              <Route path="/eligibility" element={<EligibilityPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/guide" element={<GuidePage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/agent" element={<AgentPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <CompareBar />
          <VoiceAssistant />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
