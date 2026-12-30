import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useCareerData } from "../../context/CareerDataContext";
import { ResumeAnalysisResult } from "../../types";
import confetti from "canvas-confetti";
import {
  FileText,
  UploadCloud,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
  ArrowRight,
  TrendingUp,
  Tag,
  Wand2,
  Sliders,
} from "lucide-react";

export const ResumeTab: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { latestResumeAnalysis, setLatestResumeAnalysis } = useCareerData();

  const [resumeText, setResumeText] = useState(user?.resumeText || "");
  const [targetRole, setTargetRole] = useState(user?.targetRole || "Senior Software Engineer");
  const [jobDescription, setJobDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Quick Bullet Enhancer on the fly
  const [customBulletInput, setCustomBulletInput] = useState("");
  const [isEnhancingBullet, setIsEnhancingBullet] = useState(false);
  const [enhancedBulletOptions, setEnhancedBulletOptions] = useState<
    { style: string; rewritten: string; whyItWorks: string }[] | null
  >(null);

  const handleAnalyzeResume = async () => {
    if (!resumeText.trim()) {
      setError("Please paste or upload your resume text first.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText,
          targetRole,
          jobDescription,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to analyze resume.");
      }

      setLatestResumeAnalysis(data as ResumeAnalysisResult);
      // Sync back to user profile for persistence
      updateProfile({ resumeText, targetRole });

      // Trigger celebration confetti
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (err: any) {
      console.error("Resume audit error:", err);
      setError(err.message || "Failed to complete resume audit.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setResumeText(content);
    };
    reader.readAsText(file);
  };

  const handleLoadSample = () => {
    if (user?.resumeText) {
      setResumeText(user.resumeText);
    }
  };

  const handleEnhanceSingleBullet = async () => {
    if (!customBulletInput.trim()) return;

    setIsEnhancingBullet(true);
    setEnhancedBulletOptions(null);

    try {
      const res = await fetch("/api/resume/enhance-bullet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bulletText: customBulletInput,
          roleContext: targetRole,
        }),
      });

      const data = await res.json();
      if (data.options) {
        setEnhancedBulletOptions(data.options);
      }
    } catch (e) {
      console.error("Enhance error:", e);
    } finally {
      setIsEnhancingBullet(false);
    }
  };

  const handleCopyText = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">ATS & Impact Resume Auditor</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulate Fortune 500 ATS scanners and executive hiring manager review powered by Gemini 3.7.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleLoadSample}
            className="px-3 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer"
          >
            Load Profile Resume
          </button>
        </div>
      </div>

      {/* Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Resume Text Input & Target Config */}
        <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Resume Content (Raw Text / Markdown)
            </label>
            <label className="cursor-pointer text-xs text-indigo-600 font-semibold hover:underline flex items-center space-x-1">
              <UploadCloud className="w-4 h-4" />
              <span>Upload .txt / .md</span>
              <input
                type="file"
                accept=".txt,.md,.text"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <textarea
            id="textarea-resume-text"
            rows={12}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your full resume text here (Summary, Experience, Projects, Skills, Education)..."
            className="w-full p-4 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 leading-relaxed text-slate-800"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Role to Benchmark Against
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Senior Full Stack Engineer"
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Optional Target Job Description (for keyword gap match)
              </label>
              <input
                type="text"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste key requirements or job posting snippet..."
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
              {error}
            </div>
          )}

          <button
            id="btn-run-resume-audit"
            onClick={handleAnalyzeResume}
            disabled={isLoading || !resumeText.trim()}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Running Deep ATS & Impact Analysis...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Run Complete ATS & Hiring Manager Audit</span>
              </>
            )}
          </button>
        </div>

        {/* Right Col: Instant XYZ Bullet Enhancer Tool */}
        <div className="bg-gradient-to-br from-indigo-950 to-slate-900 text-white p-5 sm:p-6 rounded-2xl shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-indigo-300">
              <Wand2 className="w-4 h-4" />
              <h3 className="font-bold text-sm text-white">Google XYZ Bullet Enhancer</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Transform weak passive bullets into high-scoring quantifiable achievements:{" "}
              <span className="italic text-indigo-300 font-medium">
                "Accomplished [X] as measured by [Y], by doing [Z]"
              </span>
            </p>

            <textarea
              rows={3}
              value={customBulletInput}
              onChange={(e) => setCustomBulletInput(e.target.value)}
              placeholder="e.g. Worked on the website checkout and fixed performance issues..."
              className="w-full p-3 text-xs bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />

            <button
              onClick={handleEnhanceSingleBullet}
              disabled={isEnhancingBullet || !customBulletInput.trim()}
              className="w-full py-2 px-3 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              {isEnhancingBullet ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Rewriting...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate 3 XYZ Variations</span>
                </>
              )}
            </button>
          </div>

          {enhancedBulletOptions && (
            <div className="mt-3 space-y-2.5 pt-3 border-t border-indigo-800/80">
              <span className="text-[11px] font-semibold text-indigo-300 uppercase tracking-wider">
                Rewritten Variations:
              </span>
              {enhancedBulletOptions.map((opt, i) => (
                <div
                  key={i}
                  className="p-2.5 bg-white/10 border border-white/15 rounded-lg text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[10px] text-indigo-300 font-bold uppercase">
                    <span>{opt.style}</span>
                    <button
                      onClick={() => handleCopyText(opt.rewritten, 100 + i)}
                      className="text-white hover:text-indigo-200"
                      title="Copy"
                    >
                      {copiedIndex === 100 + i ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                  <p className="text-slate-100 text-[11px] leading-relaxed">"{opt.rewritten}"</p>
                  <p className="text-[10px] text-slate-300 italic">{opt.whyItWorks}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Analysis Results View */}
      {latestResumeAnalysis && (
        <div className="space-y-6 animate-fadeIn">
          {/* Scorecards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* ATS Score */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center space-x-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex flex-col items-center justify-center font-bold">
                <span className="text-2xl leading-none">{latestResumeAnalysis.atsScore}</span>
                <span className="text-[9px] uppercase tracking-wider text-indigo-500">ATS Score</span>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-800">Keyword & Filter Pass</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {latestResumeAnalysis.atsScore >= 80
                    ? "Passes top enterprise ATS filters (Workday, Greenhouse)"
                    : "Moderate pass rate, add target industry keywords"}
                </p>
              </div>
            </div>

            {/* Impact & Metric Score */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center space-x-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex flex-col items-center justify-center font-bold">
                <span className="text-2xl leading-none">{latestResumeAnalysis.impactScore}</span>
                <span className="text-[9px] uppercase tracking-wider text-emerald-600">Impact</span>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-800">Quantifiable Metrics</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Measurement of business value, percentages, and revenue generated.
                </p>
              </div>
            </div>

            {/* Structure Score */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center space-x-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 flex flex-col items-center justify-center font-bold">
                <span className="text-2xl leading-none">{latestResumeAnalysis.structureScore}</span>
                <span className="text-[9px] uppercase tracking-wider text-blue-600">Clarity</span>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-800">Visual & Section Hierarchy</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Readability for hiring managers conducting a 6-second scan.
                </p>
              </div>
            </div>
          </div>

          {/* Executive Summary & Headline */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                Recommended High-Impact Headline
              </span>
              <div className="text-base font-bold text-slate-900 mt-1 flex items-center justify-between">
                <span>{latestResumeAnalysis.tailoredHeadline}</span>
                <button
                  onClick={() => handleCopyText(latestResumeAnalysis.tailoredHeadline, 999)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center space-x-1"
                >
                  {copiedIndex === 999 ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>Copy</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Executive Audit Summary
              </span>
              <p className="text-xs text-slate-700 leading-relaxed mt-1">
                {latestResumeAnalysis.summary}
              </p>
            </div>
          </div>

          {/* Strengths & Missing Keywords */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Strengths */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center space-x-2 text-emerald-700 font-semibold text-xs uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Standout Strengths</span>
              </div>
              <ul className="space-y-2">
                {latestResumeAnalysis.topStrengths.map((st, i) => (
                  <li key={i} className="text-xs text-slate-700 flex items-start space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>{st}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Missing Keywords to Add */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center space-x-2 text-indigo-700 font-semibold text-xs uppercase tracking-wider">
                <Tag className="w-4 h-4 text-indigo-600" />
                <span>Critical Missing ATS Keywords</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {latestResumeAnalysis.missingKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-indigo-50 border border-indigo-200 text-indigo-800 rounded-md text-xs font-medium"
                  >
                    + {kw}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">
                Incorporate these target keywords into your project and experience sections.
              </p>
            </div>
          </div>

          {/* Bullet Point Improvements (Before & After Rewrites) */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-900">
                AI Bullet Point Rewrites (Before vs. After)
              </h3>
            </div>

            <div className="space-y-4">
              {latestResumeAnalysis.bulletPointImprovements.map((b, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-start space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 uppercase shrink-0 mt-0.5">
                      Weak Original
                    </span>
                    <p className="text-xs text-slate-600 italic">"{b.original}"</p>
                  </div>

                  <div className="flex items-start justify-between bg-white p-3 rounded-lg border border-emerald-200 shadow-2xs">
                    <div className="flex items-start space-x-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase shrink-0 mt-0.5">
                        XYZ Rewrite
                      </span>
                      <p className="text-xs text-slate-900 font-medium leading-relaxed">
                        "{b.improved}"
                      </p>
                    </div>
                    <button
                      onClick={() => handleCopyText(b.improved, idx)}
                      className="text-slate-400 hover:text-indigo-600 p-1 shrink-0 ml-2"
                      title="Copy improved bullet"
                    >
                      {copiedIndex === idx ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    <strong className="text-slate-700">Why it works:</strong> {b.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section-by-Section Health Status */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Section-by-Section Health Audit</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {latestResumeAnalysis.sectionRecommendations.map((sec, i) => (
                <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/40 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{sec.section}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        sec.status === "Good"
                          ? "bg-emerald-100 text-emerald-800"
                          : sec.status === "Needs Improvement"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {sec.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{sec.feedback}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
