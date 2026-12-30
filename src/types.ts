export type NavigationTab = 
  | 'dashboard' 
  | 'chat' 
  | 'resume' 
  | 'jobs' 
  | 'skills' 
  | 'interview' 
  | 'profile';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  currentRole: string;
  targetRole: string;
  yearsOfExperience: number;
  experienceLevel: 'Entry' | 'Mid' | 'Senior' | 'Lead' | 'Executive';
  location: string;
  preferredWorkType: 'Remote' | 'Hybrid' | 'On-site' | 'Any';
  targetSalary: string;
  skills: string[];
  bio: string;
  resumeText: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  category?: 'general' | 'salary' | 'transition' | 'coverletter' | 'networking';
}

export interface ResumeAnalysisResult {
  atsScore: number;
  impactScore: number;
  structureScore: number;
  summary: string;
  topStrengths: string[];
  criticalGaps: string[];
  missingKeywords: string[];
  bulletPointImprovements: {
    original: string;
    improved: string;
    reason: string;
  }[];
  sectionRecommendations: {
    section: string;
    status: 'Good' | 'Needs Improvement' | 'Missing';
    feedback: string;
  }[];
  tailoredHeadline: string;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Contract' | 'Part-time';
  remoteType: 'Remote' | 'Hybrid' | 'On-site';
  salaryRange: string;
  description: string;
  requirements: string[];
  matchScore?: number;
  matchReasons?: string[];
  missingSkills?: string[];
  status?: 'saved' | 'applied' | 'interviewing' | 'offered' | 'archived';
  appliedDate?: string;
  notes?: string;
}

export interface SkillGapAnalysis {
  targetRole: string;
  overallMatchPercentage: number;
  readySkills: string[];
  skillsToAcquire: {
    skill: string;
    importance: 'Critical' | 'High' | 'Nice to have';
    timeToLearn: string;
    recommendedProjectOrResource: string;
  }[];
  learningRoadmap: {
    phase: string;
    duration: string;
    goals: string[];
    actionItems: string[];
  }[];
  industryTrends: string[];
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: 'Behavioral' | 'Technical' | 'Situational' | 'Leadership';
  contextTip?: string;
  idealAnswerPoints?: string[];
}

export interface InterviewAnswerFeedback {
  score: number; // 1-100
  strengths: string[];
  weaknesses: string[];
  starMethodAnalysis?: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  sampleBetterResponse: string;
  followUpQuestion?: string;
}

export interface InterviewSession {
  id: string;
  role: string;
  companyType: string;
  level: string;
  questions: {
    question: string;
    userAnswer?: string;
    feedback?: InterviewAnswerFeedback;
  }[];
  currentQuestionIndex: number;
  isCompleted: boolean;
  finalEvaluation?: {
    overallScore: number;
    summary: string;
    topStrengths: string[];
    keyImprovements: string[];
    hireRecommendation: 'Strong Hire' | 'Hire' | 'Leaning Hire' | 'Needs Work';
  };
  createdAt: string;
}
