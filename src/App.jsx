import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { QueueProvider } from './context/QueueContext';
import Header from './components/Header';
import Footer from './components/Footer';
import UserPWAView from './components/UserPWAView';
import AdminConsoleView from './components/AdminConsoleView';
import HeadAdminConsoleView from './components/HeadAdminConsoleView';
import TVDisplayBoard from './components/TVDisplayBoard';
import WalkInKioskView from './components/WalkInKioskView';
import AnalyticsView from './components/AnalyticsView';
import ProjectDeckView from './components/ProjectDeckView';
import PublishingGuideModal from './components/PublishingGuideModal';
import AuthModal from './components/AuthModal';
import LoginGate from './components/LoginGate';

function AppContent() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('user');
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // If user is not logged in, enforce the Login Gate
  if (!currentUser) {
    return (
      <LoginGate 
        onLoginSuccess={(user) => {
          if (user && user.role === 'admin') {
            setActiveTab('head_admin');
          } else if (user && user.role === 'staff') {
            setActiveTab('admin');
          } else {
            setActiveTab('user');
          }
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF2F8]/40 text-gray-900 font-sans selection:bg-[#9B175B] selection:text-white">
      {/* Top Navigation & Accreditation Bar */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onOpenPublishModal={() => setIsPublishModalOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)} 
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'user' && <UserPWAView />}
        {activeTab === 'admin' && <AdminConsoleView onNavigateToTV={() => setActiveTab('tv')} />}
        {activeTab === 'head_admin' && <HeadAdminConsoleView onOpenAuthModal={() => setIsAuthModalOpen(true)} />}
        {activeTab === 'tv' && <TVDisplayBoard />}
        {activeTab === 'kiosk' && <WalkInKioskView onSwitchToUser={() => setActiveTab('user')} />}
        {activeTab === 'analytics' && <AnalyticsView />}
        {activeTab === 'deck' && <ProjectDeckView />}
      </main>

      {/* Footer */}
      <Footer 
        onOpenPublishModal={() => setIsPublishModalOpen(true)}
        onSelectTab={setActiveTab}
      />

      {/* Publishing & Mobile Testing Modal */}
      <PublishingGuideModal 
        isOpen={isPublishModalOpen} 
        onClose={() => setIsPublishModalOpen(false)} 
      />

      {/* Authentication & Role Assignment Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <QueueProvider>
        <AppContent />
      </QueueProvider>
    </AuthProvider>
  );
}
