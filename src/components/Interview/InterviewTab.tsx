import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useCareerData } from "../../context/CareerDataContext";
import {
  InterviewQuestion,
  InterviewAnswerFeedback,
  InterviewSession,
} from "../../types";
import { MarkdownView } from "../Common/MarkdownView";
import confetti from "canvas-confetti";
import {
  Mic,
  Sparkles,
  Play,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Award,
  RotateCcw,
  ArrowRight,
  Send,
  Building,
  Target,
  ChevronRight,
  Clock,
  RefreshCw,
  History,
  FileCheck,
} from "lucide-react";

export const InterviewTab: React.FC = () => {
  const { user } = useAuth();
  const { interviewSessions, saveInterviewSession } = useCareerData();

  // Setup state
  const [role, setRole] = useState(user?.targetRole || "Senior Full Stack Engineer");
  const [companyType, setCompanyType] = useState("High-Growth AI Startup");
  const [level, setLevel] = useState(user?.experienceLevel || "Senior");
  const [focusArea, setFocusArea] = useState("Balanced (STAR Behavioral & Technical)");

  // Active Session state
  const [activeSession, setActiveSession] = useState<InterviewSession | null>(null);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [isEvaluatingAnswer, setIsEvaluatingAnswer] = useState(false);
  const [isGeneratingFinalReport, setIsGeneratingFinalReport] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // History viewer modal
  const [selectedPastSession, setSelectedPastSession] = useState<InterviewSession | null>(null);

  const handleStartNewSession = async () => {
    setIsGeneratingQuestions(true);
    setError(null);

    try {
      const res = await fetch("/api/interview/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          companyType,
          level,
          focusArea,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to generate interview questions.");
      }

      const questionsList: InterviewQuestion[] = data.questions || [];

      if (questionsList.length === 0) {
        throw new Error("No questions received from generator.");
      }

      const newSession: InterviewSession = {
        id: `int-session-${Date.now()}`,
        role,
        companyType,
        level,
        questions: questionsList.map((q) => ({
          question: q.question,
          userAnswer: "",
        })),
        currentQuestionIndex: 0,
        isCompleted: false,
        createdAt: new Date().toISOString(),
      };

      setActiveSession(newSession);
      setCurrentAnswer("");
    } catch (err: any) {
      console.error("Interview setup error:", err);
      setError(err.message || "Failed to start interview session.");
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!activeSession || !currentAnswer.trim()) return;

    setIsEvaluatingAnswer(true);
    setError(null);

    const currentQ = activeSession.questions[activeSession.currentQuestionIndex];

    try {
      const res = await fetch("/api/interview/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQ.question,
          userAnswer: currentAnswer,
          role: activeSession.role,
          level: activeSession.level,
        }),
      });

      const feedback: InterviewAnswerFeedback = await res.json();

      const updatedQuestions = [...activeSession.questions];
      updatedQuestions[activeSession.currentQuestionIndex] = {
        ...currentQ,
        userAnswer: currentAnswer,
        feedback,
      };

      const updatedSession = {
        ...activeSession,
        questions: updatedQuestions,
      };

      setActiveSession(updatedSession);
      saveInterviewSession(updatedSession);
    } catch (err: any) {
      console.error("Answer eval error:", err);
      setError(err.message || "Failed to evaluate answer.");
    } finally {
      setIsEvaluatingAnswer(false);
    }
  };

  const handleNextQuestion = () => {
    if (!activeSession) return;

    if (activeSession.currentQuestionIndex + 1 < activeSession.questions.length) {
      const nextSession = {
        ...activeSession,
        currentQuestionIndex: activeSession.currentQuestionIndex + 1,
      };
      setActiveSession(nextSession);
      setCurrentAnswer(nextSession.questions[nextSession.currentQuestionIndex]?.userAnswer || "");
      saveInterviewSession(nextSession);
    } else {
      // Complete interview & generate final evaluation
      handleGenerateFinalReport();
    }
  };

  const handleGenerateFinalReport = async () => {
    if (!activeSession) return;

    setIsGeneratingFinalReport(true);

    try {
      const res = await fetch("/api/interview/final-evaluation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session: activeSession,
        }),
      });

      const finalEvaluation = await res.json();

      const completedSession: InterviewSession = {
        ...activeSession,
        isCompleted: true,
        finalEvaluation,
      };

      setActiveSession(completedSession);
      saveInterviewSession(completedSession);

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (err) {
      console.error("Final report error:", err);
    } finally {
      setIsGeneratingFinalReport(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <Mic className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">AI Mock Interview Simulator</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulate realistic FAANG & high-growth startup interviews with calibrated bar-raiser feedback, STAR critique, and exemplar rewrites.
          </p>
        </div>

        {interviewSessions.length > 0 && (
          <button
            onClick={() => setSelectedPastSession(interviewSessions[0])}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <History className="w-4 h-4" />
            <span>Past Sessions ({interviewSessions.length})</span>
          </button>
        )}
      </div>

      {/* Main Container: Setup View OR Active Simulator OR Completed Report */}
      {!activeSession ? (
        /* Configuration Setup View */
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold text-slate-900">Configure Your Interview Session</h2>
            <p className="text-xs text-slate-500">
              Customize the hiring bar, company atmosphere, and question themes for high-yield preparation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Interview Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior Full Stack Engineer"
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Seniority Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as any)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 text-slate-900 bg-white"
              >
                <option value="Junior">Junior / Associate (0-2 YOE)</option>
                <option value="Mid">Mid-Level Engineer (3-5 YOE)</option>
                <option value="Senior">Senior Engineer (6-9 YOE)</option>
                <option value="Lead">Staff / Principal / Lead (10+ YOE)</option>
                <option value="Executive">Engineering Director / VP</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company Archetype
              </label>
              <select
                value={companyType}
                onChange={(e) => setCompanyType(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 text-slate-900 bg-white"
              >
                <option value="High-Growth AI Startup">High-Growth AI Startup (Speed & Ambiguity)</option>
                <option value="Big Tech / FAANG">Big Tech / FAANG (Scale & Architecture)</option>
                <option value="Enterprise SaaS">Enterprise SaaS (Security & Reliability)</option>
                <option value="FinTech & Trading">FinTech / Trading (High Throughput & Rigor)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Interview Focus Area
              </label>
              <select
                value={focusArea}
                onChange={(e) => setFocusArea(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 text-slate-900 bg-white"
              >
                <option value="Balanced (STAR Behavioral & Technical)">Balanced (STAR Behavioral + Technical)</option>
                <option value="Behavioral & STAR Leadership">Behavioral & STAR Leadership Focus</option>
                <option value="System Design & Architecture">System Architecture & Scaling</option>
                <option value="Difficult Situations & Conflict">Conflict Resolution & Stakeholder Management</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
              {error}
            </div>
          )}

          <button
            id="btn-start-interview-session"
            onClick={handleStartNewSession}
            disabled={isGeneratingQuestions}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            {isGeneratingQuestions ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Simulating Hiring Committee & Formulating Questions...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Launch Mock Interview Simulation (5 Questions)</span>
              </>
            )}
          </button>
        </div>
      ) : activeSession.isCompleted && activeSession.finalEvaluation ? (
        /* Completed Final Evaluation Scorecard */
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs max-w-4xl mx-auto space-y-6 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                Interview Performance Scorecard
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                {activeSession.role} @ {activeSession.companyType}
              </h2>
            </div>

            <div className="flex items-center space-x-3">
              <span
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                  activeSession.finalEvaluation.hireRecommendation === "Strong Hire"
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                    : activeSession.finalEvaluation.hireRecommendation === "Hire"
                    ? "bg-blue-100 text-blue-800 border border-blue-300"
                    : "bg-amber-100 text-amber-800 border border-amber-300"
                }`}
              >
                Recommendation: {activeSession.finalEvaluation.hireRecommendation}
              </span>
              <div className="text-2xl font-black text-indigo-600">
                {activeSession.finalEvaluation.overallScore}/100
              </div>
            </div>
          </div>

          {/* Executive Summary */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
              Hiring Committee Summary:
            </span>
            <p className="text-xs text-slate-800 leading-relaxed">
              {activeSession.finalEvaluation.summary}
            </p>
          </div>

          {/* Strengths & Improvements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Demonstrated Strengths</span>
              </span>
              <ul className="space-y-1.5 text-xs text-emerald-950">
                {activeSession.finalEvaluation.topStrengths.map((s, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2">
              <span className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center space-x-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Priority Improvement Areas</span>
              </span>
              <ul className="space-y-1.5 text-xs text-amber-950">
                {activeSession.finalEvaluation.keyImprovements.map((s, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-4 border-t border-slate-200 flex justify-between">
            <button
              onClick={() => setActiveSession(null)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
            >
              Start New Practice Session
            </button>
          </div>
        </div>
      ) : (
        /* Active Interview In-Progress Simulator */
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs max-w-4xl mx-auto space-y-6">
          {/* Progress Bar & Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>
                Question {activeSession.currentQuestionIndex + 1} of {activeSession.questions.length}
              </span>
              <span className="text-indigo-600 font-semibold">{activeSession.companyType}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all"
                style={{
                  width: `${
                    ((activeSession.currentQuestionIndex + 1) / activeSession.questions.length) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Current Question Display */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 rounded-xl space-y-2 shadow-xs">
            <div className="flex items-center space-x-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
              <Mic className="w-3.5 h-3.5" />
              <span>Interviewer Asks:</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white leading-relaxed">
              "{activeSession.questions[activeSession.currentQuestionIndex]?.question}"
            </h3>
          </div>

          {/* Candidate Answer Input */}
          {!activeSession.questions[activeSession.currentQuestionIndex]?.feedback ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Answer (Use the STAR framework: Situation, Task, Action, Result)
                </label>
                <textarea
                  rows={6}
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="Type your response here... Be specific about metrics, team size, challenges faced, and the direct business impact of your actions."
                  className="w-full p-4 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 leading-relaxed text-slate-900"
                />
              </div>

              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
                  {error}
                </div>
              )}

              <button
                id="btn-submit-interview-answer"
                onClick={handleSubmitAnswer}
                disabled={isEvaluatingAnswer || !currentAnswer.trim()}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                {isEvaluatingAnswer ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Evaluating with Bar-Raiser Criteria & STAR Matrix...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Submit Answer for AI Bar-Raiser Evaluation</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Instant Answer Feedback Card */
            <div className="space-y-6 animate-fadeIn">
              {/* Feedback Metrics */}
              {(() => {
                const fb = activeSession.questions[activeSession.currentQuestionIndex].feedback!;
                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
                      <div>
                        <span className="text-xs font-semibold text-indigo-700">Answer Score</span>
                        <div className="text-2xl font-bold text-indigo-900">{fb.score}/100</div>
                      </div>
                      <div className="text-xs font-medium text-indigo-700 text-right">
                        {fb.score >= 85 ? "Strong Candidate" : "Competent, needs more impact metric"}
                      </div>
                    </div>

                    {/* Strengths & Weaknesses */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-1.5">
                        <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center space-x-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Key Strengths</span>
                        </span>
                        <ul className="space-y-1 text-xs text-slate-700">
                          {fb.strengths.map((s, i) => (
                            <li key={i}>• {s}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-1.5">
                        <span className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center space-x-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Areas to Refine</span>
                        </span>
                        <ul className="space-y-1 text-xs text-slate-700">
                          {fb.weaknesses.map((w, i) => (
                            <li key={i}>• {w}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Exemplar Better Answer */}
                    <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                      <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider block">
                        Top 1% Exemplar Answer Rewrite:
                      </span>
                      <p className="text-xs text-slate-800 leading-relaxed italic bg-white p-3.5 rounded-lg border border-slate-200">
                        "{fb.sampleBetterResponse}"
                      </p>
                    </div>

                    {/* Follow up question if present */}
                    {fb.followUpQuestion && (
                      <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-lg text-xs text-indigo-900">
                        <strong className="text-indigo-800 block mb-0.5">Logical Follow-Up Question:</strong>
                        "{fb.followUpQuestion}"
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Advance button */}
              <div className="flex justify-end pt-4 border-t border-slate-200">
                <button
                  id="btn-next-interview-question"
                  onClick={handleNextQuestion}
                  disabled={isGeneratingFinalReport}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-all flex items-center space-x-2 cursor-pointer shadow-xs"
                >
                  {isGeneratingFinalReport ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Generating Final Session Report...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {activeSession.currentQuestionIndex + 1 < activeSession.questions.length
                          ? "Next Question ➔"
                          : "Finish Interview & View Final Scorecard 🏆"}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Past Sessions Modal */}
      {selectedPastSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden p-6 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-base text-slate-900">{selectedPastSession.role}</h3>
                <p className="text-xs text-slate-500">{selectedPastSession.companyType}</p>
              </div>
              <button
                onClick={() => setSelectedPastSession(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 flex-1 pr-1">
              {selectedPastSession.finalEvaluation && (
                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-indigo-900">
                      Overall Score: {selectedPastSession.finalEvaluation.overallScore}/100
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-200 text-indigo-800">
                      {selectedPastSession.finalEvaluation.hireRecommendation}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">
                    {selectedPastSession.finalEvaluation.summary}
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Questions Covered:
                </span>
                {selectedPastSession.questions.map((q, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <h5 className="text-xs font-bold text-slate-900">Q{idx + 1}: {q.question}</h5>
                    {q.userAnswer && (
                      <p className="text-[11px] text-slate-600 italic">Ans: "{q.userAnswer}"</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
