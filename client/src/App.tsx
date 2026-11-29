import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BookmarkProvider } from './context/BookmarkContext';

import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { MobileNav } from './components/common/MobileNav';
import { PWAInstallPrompt } from './components/common/PWAInstallPrompt';

import { DashboardPage } from './pages/DashboardPage';
import { NewsFeedPage } from './pages/NewsFeedPage';
import { ModelTrackerPage } from './pages/ModelTrackerPage';
import { LearningHubPage } from './pages/LearningHubPage';
import { DailyDiscoveryPage } from './pages/DailyDiscoveryPage';
import { ChatbotPage } from './pages/ChatbotPage';
import { CompaniesPage } from './pages/CompaniesPage';
import { CareersPage } from './pages/CareersPage';
import { GlobalSearchPage } from './pages/GlobalSearchPage';
import { PKMPage } from './pages/PKMPage';
import { LoginPage } from './pages/LoginPage';

const ProtectedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#090d16] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#090d16] flex flex-col">
      <Navbar
        isMobileMenuOpen={mobileMenuOpen}
        onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 md:px-6">
        <Sidebar
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 py-6 md:pl-6">
          {children}
        </main>
      </div>

      <MobileNav />
      <PWAInstallPrompt />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BookmarkProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/"
              element={
                <ProtectedLayout>
                  <DashboardPage />
                </ProtectedLayout>
              }
            />

            <Route
              path="/news"
              element={
                <ProtectedLayout>
                  <NewsFeedPage />
                </ProtectedLayout>
              }
            />

            <Route
              path="/models"
              element={
                <ProtectedLayout>
                  <ModelTrackerPage />
                </ProtectedLayout>
              }
            />

            <Route
              path="/hub"
              element={
                <ProtectedLayout>
                  <LearningHubPage />
                </ProtectedLayout>
              }
            />

            <Route
              path="/discovery"
              element={
                <ProtectedLayout>
                  <DailyDiscoveryPage />
                </ProtectedLayout>
              }
            />

            <Route
              path="/chat"
              element={
                <ProtectedLayout>
                  <ChatbotPage />
                </ProtectedLayout>
              }
            />

            <Route
              path="/companies"
              element={
                <ProtectedLayout>
                  <CompaniesPage />
                </ProtectedLayout>
              }
            />

            <Route
              path="/careers"
              element={
                <ProtectedLayout>
                  <CareersPage />
                </ProtectedLayout>
              }
            />

            <Route
              path="/search"
              element={
                <ProtectedLayout>
                  <GlobalSearchPage />
                </ProtectedLayout>
              }
            />

            <Route
              path="/pkm"
              element={
                <ProtectedLayout>
                  <PKMPage />
                </ProtectedLayout>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </BookmarkProvider>
    </AuthProvider>
  );
};

export default App;
