import React, { createContext, useContext, useState, useEffect } from "react";
import {
  JobListing,
  ResumeAnalysisResult,
  SkillGapAnalysis,
  InterviewSession,
  ChatMessage,
} from "../types";
import { INITIAL_JOB_LISTINGS } from "../data/mockData";
import { useAuth } from "./AuthContext";

interface CareerDataContextType {
  // Jobs
  jobs: JobListing[];
  addJob: (job: JobListing) => void;
  updateJobStatus: (id: string, status: JobListing["status"], notes?: string) => void;
  deleteJob: (id: string) => void;
  setJobs: React.Dispatch<React.SetStateAction<JobListing[]>>;
  
  // Resume Analysis
  latestResumeAnalysis: ResumeAnalysisResult | null;
  setLatestResumeAnalysis: (result: ResumeAnalysisResult | null) => void;

  // Skills Analysis
  latestSkillAnalysis: SkillGapAnalysis | null;
  setLatestSkillAnalysis: (result: SkillGapAnalysis | null) => void;

  // Interview Sessions
  interviewSessions: InterviewSession[];
  saveInterviewSession: (session: InterviewSession) => void;
  getInterviewSession: (id: string) => InterviewSession | undefined;

  // Chat History
  chatMessages: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  clearChatMessages: () => void;
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

const CareerDataContext = createContext<CareerDataContextType | undefined>(undefined);

export const CareerDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id || "guest";

  const [jobs, setJobs] = useState<JobListing[]>(() => {
    try {
      const stored = localStorage.getItem(`cp_jobs_${userId}`);
      return stored ? JSON.parse(stored) : INITIAL_JOB_LISTINGS;
    } catch {
      return INITIAL_JOB_LISTINGS;
    }
  });

  const [latestResumeAnalysis, setLatestResumeAnalysisState] = useState<ResumeAnalysisResult | null>(() => {
    try {
      const stored = localStorage.getItem(`cp_resume_${userId}`);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [latestSkillAnalysis, setLatestSkillAnalysisState] = useState<SkillGapAnalysis | null>(() => {
    try {
      const stored = localStorage.getItem(`cp_skills_${userId}`);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [interviewSessions, setInterviewSessions] = useState<InterviewSession[]>(() => {
    try {
      const stored = localStorage.getItem(`cp_interviews_${userId}`);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const stored = localStorage.getItem(`cp_chat_${userId}`);
      return stored
        ? JSON.parse(stored)
        : [
            {
              id: "welcome-msg",
              role: "assistant",
              content:
                "👋 Hello! I'm **CareerPulse AI**, your strategic career advisor. I can help you tailor your resume for ATS systems, prepare for behavioral & system design interviews, negotiate higher compensation, or build a personalized learning roadmap. What goal are we tackling today?",
              timestamp: new Date().toISOString(),
            },
          ];
    } catch {
      return [];
    }
  });

  // Keep state synced with localStorage
  useEffect(() => {
    if (user?.id) {
      try {
        localStorage.setItem(`cp_jobs_${user.id}`, JSON.stringify(jobs));
      } catch (e) {
        console.error("Storage error:", e);
      }
    }
  }, [jobs, user?.id]);

  useEffect(() => {
    if (user?.id && latestResumeAnalysis) {
      try {
        localStorage.setItem(`cp_resume_${user.id}`, JSON.stringify(latestResumeAnalysis));
      } catch (e) {
        console.error("Storage error:", e);
      }
    }
  }, [latestResumeAnalysis, user?.id]);

  useEffect(() => {
    if (user?.id && latestSkillAnalysis) {
      try {
        localStorage.setItem(`cp_skills_${user.id}`, JSON.stringify(latestSkillAnalysis));
      } catch (e) {
        console.error("Storage error:", e);
      }
    }
  }, [latestSkillAnalysis, user?.id]);

  useEffect(() => {
    if (user?.id) {
      try {
        localStorage.setItem(`cp_interviews_${user.id}`, JSON.stringify(interviewSessions));
      } catch (e) {
        console.error("Storage error:", e);
      }
    }
  }, [interviewSessions, user?.id]);

  useEffect(() => {
    if (user?.id) {
      try {
        localStorage.setItem(`cp_chat_${user.id}`, JSON.stringify(chatMessages));
      } catch (e) {
        console.error("Storage error:", e);
      }
    }
  }, [chatMessages, user?.id]);

  const addJob = (job: JobListing) => {
    setJobs((prev) => [job, ...prev.filter((j) => j.id !== job.id)]);
  };

  const updateJobStatus = (id: string, status: JobListing["status"], notes?: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === id
          ? {
              ...j,
              status,
              ...(notes ? { notes } : {}),
              ...(status === "applied" && !j.appliedDate ? { appliedDate: new Date().toISOString().split("T")[0] } : {}),
            }
          : j
      )
    );
  };

  const deleteJob = (id: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
  };

  const setLatestResumeAnalysis = (res: ResumeAnalysisResult | null) => {
    setLatestResumeAnalysisState(res);
  };

  const setLatestSkillAnalysis = (res: SkillGapAnalysis | null) => {
    setLatestSkillAnalysisState(res);
  };

  const saveInterviewSession = (session: InterviewSession) => {
    setInterviewSessions((prev) => {
      const idx = prev.findIndex((s) => s.id === session.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = session;
        return updated;
      }
      return [session, ...prev];
    });
  };

  const getInterviewSession = (id: string) => {
    return interviewSessions.find((s) => s.id === id);
  };

  const addChatMessage = (msg: ChatMessage) => {
    setChatMessages((prev) => [...prev, msg]);
  };

  const clearChatMessages = () => {
    const welcome: ChatMessage = {
      id: `welcome-${Date.now()}`,
      role: "assistant",
      content:
        "Chat history cleared. How can I help you take the next step in your career journey today?",
      timestamp: new Date().toISOString(),
    };
    setChatMessages([welcome]);
  };

  return (
    <CareerDataContext.Provider
      value={{
        jobs,
        addJob,
        updateJobStatus,
        deleteJob,
        setJobs,
        latestResumeAnalysis,
        setLatestResumeAnalysis,
        latestSkillAnalysis,
        setLatestSkillAnalysis,
        interviewSessions,
        saveInterviewSession,
        getInterviewSession,
        chatMessages,
        addChatMessage,
        clearChatMessages,
        setChatMessages,
      }}
    >
      {children}
    </CareerDataContext.Provider>
  );
};

export const useCareerData = () => {
  const context = useContext(CareerDataContext);
  if (!context) {
    throw new Error("useCareerData must be used within a CareerDataProvider");
  }
  return context;
};
