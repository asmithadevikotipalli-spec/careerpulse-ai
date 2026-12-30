import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useCareerData } from "../../context/CareerDataContext";
import { SkillGapAnalysis } from "../../types";
import {
  GraduationCap,
  Sparkles,
  CheckCircle2,
  Clock,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Layers,
  Plus,
  X,
  Target,
  RefreshCw,
} from "lucide-react";

export const SkillsTab: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { latestSkillAnalysis, setLatestSkillAnalysis } = useCareerData();

  const [targetRoleInput, setTargetRoleInput] = useState(user?.targetRole || "Senior Full Stack AI Engineer");
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel || "Mid");
  const [skillsList, setSkillsList] = useState<string[]>(user?.skills || ["React", "TypeScript", "Node.js"]);
  const [newSkillText, setNewSkillText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Roadmap check state
  const [completedRoadmapItems, setCompletedRoadmapItems] = useState<Record<string, boolean>>({});

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillText.trim()) return;
    const trimmed = newSkillText.trim();
    if (!skillsList.includes(trimmed)) {
      const updated = [...skillsList, trimmed];
      setSkillsList(updated);
      updateProfile({ skills: updated });
    }
    setNewSkillText("");
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    const updated = skillsList.filter((s) => s !== skillToRemove);
    setSkillsList(updated);
    updateProfile({ skills: updated });
  };

  const handleRunSkillAudit = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/skills/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentSkills: skillsList,
          targetRole: targetRoleInput,
          experienceLevel,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to analyze skills.");
      }

      setLatestSkillAnalysis(data as SkillGapAnalysis);
    } catch (err: any) {
      console.error("Skill audit error:", err);
      setError(err.message || "Failed to complete skill gap analysis.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleRoadmapItem = (key: string) => {
    setCompletedRoadmapItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Skills Gap Matrix & Learning Roadmap
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Compare your current technical & leadership stack against senior market requirements to pinpoint high-ROI learning paths.
          </p>
        </div>
      </div>

      {/* Target Setup & Current Skill Badges */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target Senior Role
            </label>
            <input
              type="text"
              value={targetRoleInput}
              onChange={(e) => setTargetRoleInput(e.target.value)}
              placeholder="e.g. Senior AI Engineer or Lead Product Architect"
              className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Current Seniority
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value as any)}
              className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 bg-white"
            >
              <option value="Entry">Entry (0-2 years)</option>
              <option value="Mid">Mid-Level (3-5 years)</option>
              <option value="Senior">Senior (6-9 years)</option>
              <option value="Lead">Staff / Principal (10+ years)</option>
            </select>
          </div>
        </div>

        {/* Current Verified Skills */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Your Current Verified Skills ({skillsList.length})
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {skillsList.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center space-x-1.5 px-3 py-1 bg-slate-100 border border-slate-200 text-slate-800 rounded-lg text-xs font-medium"
              >
                <span>{skill}</span>
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  className="text-slate-400 hover:text-rose-600 ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}

            {/* Quick add input */}
            <form onSubmit={handleAddSkill} className="inline-flex items-center">
              <input
                type="text"
                value={newSkillText}
                onChange={(e) => setNewSkillText(e.target.value)}
                placeholder="+ Add skill..."
                className="px-3 py-1 text-xs bg-slate-50 border border-dashed border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 w-32"
              />
            </form>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
            {error}
          </div>
        )}

        <button
          id="btn-run-skills-audit"
          onClick={handleRunSkillAudit}
          disabled={isLoading}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing Skill Graph & Generating 3-Phase Roadmap...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Analyze Skill Gaps & Generate Personalized Learning Roadmap</span>
            </>
          )}
        </button>
      </div>

      {/* Analysis Results View */}
      {latestSkillAnalysis && (
        <div className="space-y-6 animate-fadeIn">
          {/* Top Metric Header */}
          <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white p-6 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">
                Overall Alignment
              </span>
              <h2 className="text-2xl font-bold text-white mt-1">
                {latestSkillAnalysis.targetRole}
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                You currently possess {latestSkillAnalysis.readySkills.length} core competencies.
              </p>
            </div>

            <div className="flex items-center space-x-4 bg-white/10 p-4 rounded-xl border border-white/15">
              <div className="text-3xl font-black text-white">
                {latestSkillAnalysis.overallMatchPercentage}%
              </div>
              <div className="text-xs text-indigo-200">
                <div className="font-semibold text-white">Match Readiness</div>
                <div>Top candidate tier</div>
              </div>
            </div>
          </div>

          {/* 2 Cols: Ready Skills vs High ROI Skills to Acquire */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Ready Skills */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center space-x-2 text-emerald-700 font-semibold text-xs uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Your Strong Foundational Skills</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {latestSkillAnalysis.readySkills.map((s, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium flex items-center space-x-1"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>{s}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Emerging Industry Trends */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center space-x-2 text-indigo-700 font-semibold text-xs uppercase tracking-wider">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                <span>2025-2026 Industry Technology Shifts</span>
              </div>
              <ul className="space-y-2">
                {latestSkillAnalysis.industryTrends.map((t, i) => (
                  <li key={i} className="text-xs text-slate-700 flex items-start space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* High Priority Skills to Acquire */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-900">
                High-Yield Competencies to Acquire
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {latestSkillAnalysis.skillsToAcquire.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-slate-900">{item.skill}</h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          item.importance === "Critical"
                            ? "bg-rose-100 text-rose-800"
                            : item.importance === "High"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {item.importance}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1 text-[11px] text-slate-500">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{item.timeToLearn}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 text-[11px] text-slate-600 leading-relaxed">
                    <strong className="text-slate-800 block mb-0.5">Recommended Project:</strong>
                    {item.recommendedProjectOrResource}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Structured 3-Phase Chronological Learning Roadmap */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  Chronological Action Roadmap
                </h3>
              </div>
              <span className="text-xs text-slate-400">Interactive Execution Tracker</span>
            </div>

            <div className="space-y-6 relative before:absolute before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-indigo-100">
              {latestSkillAnalysis.learningRoadmap.map((phase, pIdx) => (
                <div key={pIdx} className="relative pl-9 space-y-3">
                  {/* Timeline dot */}
                  <div className="absolute left-0 top-1 w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {pIdx + 1}
                  </div>

                  <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="font-bold text-xs text-slate-900">{phase.phase}</h4>
                      <span className="text-[11px] font-semibold text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded border border-indigo-100">
                        {phase.duration}
                      </span>
                    </div>

                    {/* Goals */}
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Core Milestones:
                      </span>
                      <ul className="mt-1 space-y-1 text-xs text-slate-700">
                        {phase.goals.map((g, gIdx) => (
                          <li key={gIdx} className="flex items-start space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                            <span>{g}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Action Items with checkboxes */}
                    <div className="pt-2 border-t border-slate-200">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                        Action Checklist:
                      </span>
                      <div className="space-y-1.5">
                        {phase.actionItems.map((act, aIdx) => {
                          const itemKey = `${pIdx}-${aIdx}`;
                          const isDone = !!completedRoadmapItems[itemKey];
                          return (
                            <label
                              key={aIdx}
                              className="flex items-start space-x-2.5 p-2 bg-white rounded-lg border border-slate-200 text-xs text-slate-800 hover:bg-indigo-50/20 cursor-pointer transition-colors"
                            >
                              <input
                                type="checkbox"
                                checked={isDone}
                                onChange={() => toggleRoadmapItem(itemKey)}
                                className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                              />
                              <span className={isDone ? "line-through text-slate-400" : ""}>
                                {act}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
