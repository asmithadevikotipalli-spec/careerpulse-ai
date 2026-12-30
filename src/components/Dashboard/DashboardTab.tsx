import React from "react";
import { NavigationTab } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useCareerData } from "../../context/CareerDataContext";
import {
  Sparkles,
  FileText,
  Briefcase,
  GraduationCap,
  Mic,
  ArrowRight,
  TrendingUp,
  Target,
  CheckCircle2,
  AlertCircle,
  Clock,
  Compass,
  Award,
} from "lucide-react";

interface DashboardTabProps {
  onNavigate: (tab: NavigationTab) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { latestResumeAnalysis, latestSkillAnalysis, jobs, interviewSessions } = useCareerData();

  const atsScore = latestResumeAnalysis?.atsScore || 78;
  const appliedCount = jobs.filter((j) => j.status === "applied" || j.status === "interviewing").length;
  const interviewAvgScore =
    interviewSessions.length > 0
      ? Math.round(
          interviewSessions.reduce((acc, s) => acc + (s.finalEvaluation?.overallScore || 75), 0) /
            interviewSessions.length
        )
      : 72;
  const skillMatchPercent = latestSkillAnalysis?.overallMatchPercentage || 82;

  // Composite Readiness
  const overallReadiness = Math.round(
    (atsScore * 0.35 + interviewAvgScore * 0.35 + skillMatchPercent * 0.3)
  );

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 border border-slate-800 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Career Trajectory Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome back, {user?.name || "Professional"}
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              You are on track targeting{" "}
              <span className="font-semibold text-indigo-300 underline underline-offset-4 decoration-indigo-400">
                {user?.targetRole || "Senior Technology Roles"}
              </span>
              . Here is your real-time career readiness audit and recommended next milestones.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              id="btn-dash-quick-interview"
              onClick={() => onNavigate("interview")}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              <span>Start Mock Interview</span>
            </button>
            <button
              id="btn-dash-quick-resume"
              onClick={() => onNavigate("resume")}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Audit Resume</span>
            </button>
          </div>
        </div>

        {/* Decorative ambient glow */}
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Score */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Career Readiness
            </span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-slate-900">{overallReadiness}</span>
            <span className="text-xs font-medium text-slate-500">/ 100</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-indigo-600 h-full rounded-full transition-all"
              style={{ width: `${overallReadiness}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {overallReadiness >= 85 ? "Interview ready candidate" : "Good progress, polish recommended"}
          </p>
        </div>

        {/* ATS Resume Score */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              ATS Match Score
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-slate-900">{atsScore}%</span>
            <span className="text-xs font-medium text-emerald-600 font-semibold">
              {atsScore >= 80 ? "High Pass" : "Needs Tuning"}
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all"
              style={{ width: `${atsScore}%` }}
            />
          </div>
          <button
            onClick={() => onNavigate("resume")}
            className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium flex items-center space-x-1"
          >
            <span>Optimize bullet points</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Skill Match % */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Skill Alignment
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-slate-900">{skillMatchPercent}%</span>
            <span className="text-xs font-medium text-slate-500">
              {user?.skills?.length || 8} verified
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-full transition-all"
              style={{ width: `${skillMatchPercent}%` }}
            />
          </div>
          <button
            onClick={() => onNavigate("skills")}
            className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium flex items-center space-x-1"
          >
            <span>View 3-phase roadmap</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Pipeline & Applications */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Pipeline
            </span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-slate-900">{jobs.length}</span>
            <span className="text-xs text-blue-600 font-semibold">
              {appliedCount} in progress
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, (jobs.length / 8) * 100)}%` }}
            />
          </div>
          <button
            onClick={() => onNavigate("jobs")}
            className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium flex items-center space-x-1"
          >
            <span>Explore matching roles</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Priority Milestones & Quick AI Catalysts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Priority Next Steps */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-indigo-600" />
                <h3 className="font-semibold text-sm text-slate-900">
                  Recommended Career Milestones
                </h3>
              </div>
              <span className="text-xs text-slate-400">Personalized by Gemini</span>
            </div>

            <div className="space-y-3">
              <div
                onClick={() => onNavigate("resume")}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all flex items-start justify-between group cursor-pointer"
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-amber-50 text-amber-700 mt-0.5">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors">
                      Quantify Experience Bullets using Google XYZ Formula
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Strengthen 3 bullet points with revenue metrics and latency gains to reach 90+ ATS score.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-indigo-600 flex items-center space-x-1 group-hover:translate-x-1 transition-transform">
                  <span>Fix</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>

              <div
                onClick={() => onNavigate("interview")}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all flex items-start justify-between group cursor-pointer"
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-indigo-50 text-indigo-700 mt-0.5">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors">
                      Complete Behavioral STAR Practice Session
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Practice leadership conflict and system architecture scaling questions with instant AI bar-raiser feedback.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-indigo-600 flex items-center space-x-1 group-hover:translate-x-1 transition-transform">
                  <span>Practice</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>

              <div
                onClick={() => onNavigate("jobs")}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all flex items-start justify-between group cursor-pointer"
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-700 mt-0.5">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors">
                      Review Top Matched Positions (90%+ Fit)
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Generate tailored cover letters and track applications through your personalized pipeline.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-indigo-600 flex items-center space-x-1 group-hover:translate-x-1 transition-transform">
                  <span>Apply</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </div>

          {/* Quick AI Advisor Prompts */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Compass className="w-4 h-4 text-indigo-600" />
                <h3 className="font-semibold text-sm text-slate-900">
                  Ask CareerPulse AI Advisor
                </h3>
              </div>
              <button
                onClick={() => onNavigate("chat")}
                className="text-xs text-indigo-600 font-semibold hover:underline"
              >
                Open Full Chat ➔
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                onClick={() => onNavigate("chat")}
                className="text-left p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all text-xs text-slate-700"
              >
                <span className="font-semibold block text-slate-900 mb-1">
                  💰 How to negotiate $20k higher?
                </span>
                Get exact counter-offer wording & total compensation strategy.
              </button>

              <button
                onClick={() => onNavigate("chat")}
                className="text-left p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all text-xs text-slate-700"
              >
                <span className="font-semibold block text-slate-900 mb-1">
                  🚀 Transitioning into AI Engineering
                </span>
                Curated 90-day transition timeline with high-yield projects.
              </button>

              <button
                onClick={() => onNavigate("chat")}
                className="text-left p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all text-xs text-slate-700"
              >
                <span className="font-semibold block text-slate-900 mb-1">
                  🌟 LinkedIn Headline Generator
                </span>
                Write 3 high-impact headlines to attract top tech recruiters.
              </button>

              <button
                onClick={() => onNavigate("chat")}
                className="text-left p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all text-xs text-slate-700"
              >
                <span className="font-semibold block text-slate-900 mb-1">
                  📋 30-60-90 Day Executive Plan
                </span>
                Blueprint to make immediate high-visibility impact in your new role.
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Active Application Tracker & Profile Quickview */}
        <div className="space-y-6">
          {/* Target Role Card */}
          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
                Target Role Benchmark
              </span>
              <span className="px-2 py-0.5 bg-indigo-500/30 text-indigo-200 rounded text-[10px] font-medium border border-indigo-400/30">
                {user?.experienceLevel || "Mid"} Level
              </span>
            </div>

            <div>
              <h4 className="text-lg font-bold text-white">{user?.targetRole}</h4>
              <p className="text-xs text-indigo-200 mt-1">
                Target Comp: <span className="text-white font-semibold">{user?.targetSalary}</span>
              </p>
            </div>

            <div className="pt-3 border-t border-indigo-800/80 flex items-center justify-between text-xs">
              <span className="text-indigo-300">Top Verified Skills:</span>
              <span className="text-white font-medium">{user?.skills?.length || 0} skills</span>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {(user?.skills || ["React", "TypeScript", "Node.js"]).slice(0, 5).map((s, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 bg-indigo-800/50 border border-indigo-700/60 rounded text-[11px] text-indigo-200"
                >
                  {s}
                </span>
              ))}
            </div>

            <button
              onClick={() => onNavigate("profile")}
              className="w-full py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors border border-white/20 cursor-pointer"
            >
              Edit Profile & Target Role
            </button>
          </div>

          {/* Active Job Leads Preview */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm text-slate-900">Active Job Pipeline</h3>
              <button
                onClick={() => onNavigate("jobs")}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
              >
                View Board ➔
              </button>
            </div>

            <div className="space-y-2.5">
              {jobs.slice(0, 3).map((j) => (
                <div
                  key={j.id}
                  onClick={() => onNavigate("jobs")}
                  className="p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/20 transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="text-xs font-semibold text-slate-900 line-clamp-1">
                        {j.title}
                      </h5>
                      <p className="text-[11px] text-slate-500">{j.company} • {j.location}</p>
                    </div>
                    {j.matchScore && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {j.matchScore}%
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10px]">
                    <span className="text-slate-500 font-medium">{j.salaryRange}</span>
                    <span className="capitalize px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                      {j.status || "saved"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
