import React, { createContext, useContext, useState, useEffect } from "react";
import { UserProfile } from "../types";
import { DEMO_PROFILES } from "../data/mockData";

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<boolean>;
  register: (profileData: Partial<UserProfile>) => Promise<boolean>;
  loginAsDemo: (demoId: string) => void;
  logout: () => void;
  updateProfile: (updated: Partial<UserProfile>) => void;
  isAuthModalOpen: boolean;
  openAuthModal: (mode?: "login" | "register") => void;
  closeAuthModal: () => void;
  authModalMode: "login" | "register";
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "career_pulse_user_v1";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register">("login");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      } else {
        // Default to first demo profile so user can immediately experience full capabilities
        setUser(DEMO_PROFILES[0]);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_PROFILES[0]));
      }
    } catch (e) {
      console.error("Failed to load user from local storage", e);
      setUser(DEMO_PROFILES[0]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const openAuthModal = (mode: "login" | "register" = "login") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = async (email: string): Promise<boolean> => {
    const existing = DEMO_PROFILES.find((p) => p.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      setUser(existing);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } else {
      const customUser: UserProfile = {
        id: `user-${Date.now()}`,
        name: email.split("@")[0] || "Professional",
        email,
        currentRole: "Software Engineer",
        targetRole: "Senior Engineer",
        yearsOfExperience: 3,
        experienceLevel: "Mid",
        location: "San Francisco, CA",
        preferredWorkType: "Remote",
        targetSalary: "$150,000",
        skills: ["React", "TypeScript", "Node.js"],
        bio: "Dedicated professional aiming to accelerate career growth.",
        resumeText: "",
        createdAt: new Date().toISOString(),
      };
      setUser(customUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customUser));
    }
    setIsAuthModalOpen(false);
    return true;
  };

  const register = async (profileData: Partial<UserProfile>): Promise<boolean> => {
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name: profileData.name || "New Candidate",
      email: profileData.email || `candidate_${Date.now()}@example.com`,
      currentRole: profileData.currentRole || "Professional",
      targetRole: profileData.targetRole || "Target Senior Role",
      yearsOfExperience: profileData.yearsOfExperience || 2,
      experienceLevel: profileData.experienceLevel || "Mid",
      location: profileData.location || "Remote",
      preferredWorkType: profileData.preferredWorkType || "Remote",
      targetSalary: profileData.targetSalary || "$140,000",
      skills: profileData.skills || ["Communication", "Problem Solving", "Leadership"],
      bio: profileData.bio || "Motivated candidate seeking top tier career opportunities.",
      resumeText: profileData.resumeText || "",
      createdAt: new Date().toISOString(),
    };

    setUser(newUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    setIsAuthModalOpen(false);
    return true;
  };

  const loginAsDemo = (demoId: string) => {
    const target = DEMO_PROFILES.find((p) => p.id === demoId) || DEMO_PROFILES[0];
    setUser(target);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(target));
    setIsAuthModalOpen(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const updateProfile = (updated: Partial<UserProfile>) => {
    if (!user) return;
    const merged = { ...user, ...updated };
    setUser(merged);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        loginAsDemo,
        logout,
        updateProfile,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        authModalMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
