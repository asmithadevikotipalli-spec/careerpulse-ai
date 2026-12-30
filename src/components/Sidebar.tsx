import React from "react";
import { NavigationTab } from "../types";
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  Briefcase,
  GraduationCap,
  Mic,
  UserCheck,
  ChevronRight,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCareerData } from "../context/CareerDataContext";

interface SidebarProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
}) => {
  const { user } = useAuth();
  const { latestResumeAnalysis, jobs, interviewSessions } = useCareerData();

  const navItems: {
    id: NavigationTab;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
    description: string;
  }[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="w-4 h-4" />,
      description: "Overview & metrics",
    },
    {
      id: "chat",
      label: "AI Career Coach",
      icon: <MessageSquare className="w-4 h-4" />,
      badge: "Gemini",
      description: "Advice & negotiation",
    },
    {
      id: "resume",
      label: "Resume ATS Review",
      icon: <FileText className="w-4 h-4" />,
      badge: latestResumeAnalysis ? `${latestResumeAnalysis.atsScore}%` : undefined,
      description: "ATS & bullet optimizer",
    },
    {
      id: "jobs",
      label: "Job Match & Tracker",
      icon: <Briefcase className="w-4 h-4" />,
      badge: jobs.length > 0 ? jobs.length : undefined,
      description: "Matched listings & pipeline",
    },
    {
      id: "skills",
      label: "Skill Gap & Roadmap",
      icon: <GraduationCap className="w-4 h-4" />,
      description: "Personalized learning",
    },
    {
      id: "interview",
      label: "Mock Interview AI",
      icon: <Mic className="w-4 h-4" />,
      badge: interviewSessions.length > 0 ? `${interviewSessions.length} done` : "New",
      description: "STAR method simulator",
    },
    {
      id: "profile",
      label: "Profile & Goals",
      icon: <UserCheck className="w-4 h-4" />,
      description: "Target roles & skills",
    },
  ];

  const handleNavClick = (tab: NavigationTab) => {
    onSelectTab(tab);
    onClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-200 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } border-r border-slate-800`}
      >
        {/* Top Section */}
        <div className="p-4 space-y-6 overflow-y-auto">
          {/* Active Profile Pill */}
          {user && (
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3">
              <div className="flex items-center space-x-2.5 mb-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                  {user.name.charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <h4 className="text-xs font-semibold text-white truncate">{user.name}</h4>
                  <p className="text-[11px] text-slate-400 truncate">{user.currentRole}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-700/60 text-[11px]">
                <span className="text-slate-400">Targeting:</span>
                <span className="text-indigo-400 font-medium truncate max-w-[130px]">
                  {user.targetRole}
                </span>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="space-y-1">
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Career Workspace
            </div>

            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group cursor-pointer ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-sm font-semibold"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <div className="flex items-center space-x-3 truncate">
                    <span
                      className={`p-1.5 rounded-lg ${
                        isActive
                          ? "bg-indigo-500/40 text-white"
                          : "text-slate-400 group-hover:text-white group-hover:bg-slate-700/50"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <div className="text-left truncate">
                      <div className="truncate">{item.label}</div>
                      <div
                        className={`text-[10px] truncate ${
                          isActive ? "text-indigo-200" : "text-slate-500 group-hover:text-slate-400"
                        }`}
                      >
                        {item.description}
                      </div>
                    </div>
                  </div>

                  {item.badge && (
                    <span
                      className={`ml-2 px-1.5 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
                        isActive
                          ? "bg-white text-indigo-700"
                          : "bg-slate-800 text-slate-300 border border-slate-700"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom AI Readiness Card */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="p-3 bg-gradient-to-br from-indigo-950 to-slate-900 border border-indigo-900/60 rounded-xl space-y-2">
            <div className="flex items-center space-x-2 text-indigo-300">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-semibold">Career Readiness</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                style={{
                  width: latestResumeAnalysis
                    ? `${Math.round((latestResumeAnalysis.atsScore + (interviewSessions.length ? 85 : 40)) / 2)}%`
                    : "68%",
                }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-medium">
              <span>Goal: {user?.targetRole.split(" ")[0]}</span>
              <span className="text-indigo-300 font-semibold">
                {latestResumeAnalysis
                  ? `${Math.round((latestResumeAnalysis.atsScore + (interviewSessions.length ? 85 : 40)) / 2)}%`
                  : "68%"}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
