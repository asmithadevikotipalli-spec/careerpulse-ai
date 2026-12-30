import React, { useState } from "react";
import { NavigationTab } from "./types";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CareerDataProvider } from "./context/CareerDataContext";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { AuthModal } from "./components/AuthModal";
import { DashboardTab } from "./components/Dashboard/DashboardTab";
import { ChatTab } from "./components/Chat/ChatTab";
import { ResumeTab } from "./components/Resume/ResumeTab";
import { JobsTab } from "./components/Jobs/JobsTab";
import { SkillsTab } from "./components/Skills/SkillsTab";
import { InterviewTab } from "./components/Interview/InterviewTab";
import { ProfileTab } from "./components/Profile/ProfileTab";

const MainAppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderActiveTab = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardTab onNavigate={(tab) => setActiveTab(tab)} />;
      case "chat":
        return <ChatTab />;
      case "resume":
        return <ResumeTab />;
      case "jobs":
        return <JobsTab />;
      case "skills":
        return <SkillsTab />;
      case "interview":
        return <InterviewTab />;
      case "profile":
        return <ProfileTab />;
      default:
        return <DashboardTab onNavigate={(tab) => setActiveTab(tab)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Header */}
      <Header
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenProfile={() => setActiveTab("profile")}
      />

      {/* Body Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => setActiveTab(tab)}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Main Content View */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {renderActiveTab()}
          </div>
        </main>
      </div>

      {/* Global Modals */}
      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <CareerDataProvider>
        <MainAppContent />
      </CareerDataProvider>
    </AuthProvider>
  );
}
