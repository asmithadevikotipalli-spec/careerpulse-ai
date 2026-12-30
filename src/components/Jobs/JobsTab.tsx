import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useCareerData } from "../../context/CareerDataContext";
import { JobListing } from "../../types";
import { MarkdownView } from "../Common/MarkdownView";
import {
  Briefcase,
  Search,
  Sparkles,
  MapPin,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  FileText,
  Trash2,
  Filter,
  Copy,
  Check,
  X,
  ExternalLink,
  Plus,
  RefreshCw,
} from "lucide-react";

export const JobsTab: React.FC = () => {
  const { user } = useAuth();
  const { jobs, addJob, updateJobStatus, deleteJob, setJobs } = useCareerData();

  const [activeFilterTab, setActiveFilterTab] = useState<"all" | "saved" | "applied" | "interviewing" | "offered">("all");
  const [searchRole, setSearchRole] = useState(user?.targetRole || "Full Stack Engineer");
  const [searchLocation, setSearchLocation] = useState(user?.location || "Remote");
  const [remoteFilter, setRemoteFilter] = useState("Remote");
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cover letter modal state
  const [selectedJobForLetter, setSelectedJobForLetter] = useState<JobListing | null>(null);
  const [generatedLetter, setGeneratedLetter] = useState<string>("");
  const [isGeneratingLetter, setIsGeneratingLetter] = useState(false);
  const [copiedLetter, setCopiedLetter] = useState(false);

  // Custom add job state
  const [showAddJobModal, setShowAddJobModal] = useState(false);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newJobCompany, setNewJobCompany] = useState("");
  const [newJobLocation, setNewJobLocation] = useState("Remote");
  const [newJobSalary, setNewJobSalary] = useState("$150,000 - $180,000");

  const handleGenerateAIMatches = async () => {
    setIsSearching(true);
    setError(null);

    try {
      const res = await fetch("/api/jobs/generate-matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userProfile: user,
          searchFilters: {
            role: searchRole,
            location: searchLocation,
            remoteType: remoteFilter,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to search job matches.");
      }

      if (Array.isArray(data.jobs)) {
        // Merge with existing jobs, marking new ones
        const existingIds = new Set(jobs.map((j) => j.id));
        const newJobs = data.jobs.filter((j: JobListing) => !existingIds.has(j.id));
        setJobs((prev) => [...newJobs, ...prev]);
      }
    } catch (err: any) {
      console.error("Job search error:", err);
      setError(err.message || "Failed to search job matches.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleOpenCoverLetter = async (job: JobListing) => {
    setSelectedJobForLetter(job);
    setGeneratedLetter("");
    setIsGeneratingLetter(true);
    setCopiedLetter(false);

    try {
      const res = await fetch("/api/jobs/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job,
          userProfile: user,
        }),
      });

      const data = await res.json();
      if (data.coverLetter) {
        setGeneratedLetter(data.coverLetter);
      }
    } catch (err) {
      console.error("Cover letter error:", err);
      setGeneratedLetter("Failed to generate cover letter. Please try again.");
    } finally {
      setIsGeneratingLetter(false);
    }
  };

  const handleCopyLetter = () => {
    navigator.clipboard.writeText(generatedLetter);
    setCopiedLetter(true);
    setTimeout(() => setCopiedLetter(false), 2000);
  };

  const handleAddCustomJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobTitle || !newJobCompany) return;

    const custom: JobListing = {
      id: `job-custom-${Date.now()}`,
      title: newJobTitle,
      company: newJobCompany,
      location: newJobLocation,
      type: "Full-time",
      remoteType: newJobLocation.toLowerCase().includes("remote") ? "Remote" : "Hybrid",
      salaryRange: newJobSalary,
      description: `Opportunity at ${newJobCompany} for ${newJobTitle}.`,
      requirements: ["Relevant industry experience", "Proven track record"],
      matchScore: 85,
      matchReasons: ["Matches target role profile"],
      missingSkills: [],
      status: "saved",
    };

    addJob(custom);
    setShowAddJobModal(false);
    setNewJobTitle("");
    setNewJobCompany("");
  };

  const filteredJobs = jobs.filter((j) => {
    if (activeFilterTab === "all") return true;
    return j.status === activeFilterTab;
  });

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <Briefcase className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">AI Job Match & Pipeline Tracker</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Discover opportunities precisely matched to your verified skills with transparent match scoring and tailored cover letter generation.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAddJobModal(true)}
            className="px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Track Custom Job</span>
          </button>
        </div>
      </div>

      {/* AI Search & Filter Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Target Role
            </label>
            <input
              type="text"
              value={searchRole}
              onChange={(e) => setSearchRole(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Location / Region
            </label>
            <input
              type="text"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              placeholder="e.g. San Francisco or Remote"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Work Arrangement
            </label>
            <select
              value={remoteFilter}
              onChange={(e) => setRemoteFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 bg-white"
            >
              <option value="Remote">Remote Only</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
              <option value="Any">Any Arrangement</option>
            </select>
          </div>
        </div>

        <button
          id="btn-ai-search-jobs"
          onClick={handleGenerateAIMatches}
          disabled={isSearching}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
        >
          {isSearching ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Scanning and scoring market listings for your profile...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate AI Market Matches</span>
            </>
          )}
        </button>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
            {error}
          </div>
        )}
      </div>

      {/* Pipeline Status Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {[
          { id: "all", label: "All Opportunities", count: jobs.length },
          { id: "saved", label: "Saved / Wishlist", count: jobs.filter((j) => (j.status || "saved") === "saved").length },
          { id: "applied", label: "Applied", count: jobs.filter((j) => j.status === "applied").length },
          { id: "interviewing", label: "Interviewing", count: jobs.filter((j) => j.status === "interviewing").length },
          { id: "offered", label: "Offers", count: jobs.filter((j) => j.status === "offered").length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilterTab(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5 cursor-pointer ${
              activeFilterTab === tab.id
                ? "bg-indigo-600 text-white"
                : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                activeFilterTab === tab.id
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Job Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredJobs.map((job) => (
          <div
            key={job.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 transition-all flex flex-col justify-between space-y-4"
          >
            {/* Top info */}
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 leading-snug">{job.title}</h3>
                  <p className="text-xs font-medium text-slate-600 mt-0.5">{job.company}</p>
                </div>
                {job.matchScore && (
                  <span className="px-2 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    {job.matchScore}% Match
                  </span>
                )}
              </div>

              {/* Location & Comp Pills */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-2">
                <span className="flex items-center space-x-1 px-2 py-0.5 bg-slate-100 rounded-md">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>{job.location} ({job.remoteType})</span>
                </span>
                <span className="flex items-center space-x-1 px-2 py-0.5 bg-slate-100 rounded-md font-semibold text-slate-700">
                  <DollarSign className="w-3 h-3 text-slate-400" />
                  <span>{job.salaryRange}</span>
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mt-3 line-clamp-2">
                {job.description}
              </p>

              {/* Match Highlights */}
              {job.matchReasons && job.matchReasons.length > 0 && (
                <div className="mt-3 p-2.5 bg-emerald-50/50 border border-emerald-100 rounded-lg space-y-1">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">
                    Match Factors:
                  </span>
                  {job.matchReasons.slice(0, 2).map((r, i) => (
                    <div key={i} className="text-[11px] text-emerald-700 flex items-center space-x-1.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span className="line-clamp-1">{r}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Missing Skills Warning */}
              {job.missingSkills && job.missingSkills.length > 0 && (
                <div className="mt-2 text-[11px] text-amber-700 bg-amber-50/60 p-2 rounded-lg border border-amber-100">
                  <span className="font-semibold">Bridge this gap: </span>
                  {job.missingSkills.join(", ")}
                </div>
              )}
            </div>

            {/* Bottom Actions & Status Manager */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Status:</span>
                <select
                  value={job.status || "saved"}
                  onChange={(e) => updateJobStatus(job.id, e.target.value as any)}
                  className="text-xs font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 cursor-pointer"
                >
                  <option value="saved">Wishlist / Saved</option>
                  <option value="applied">Applied</option>
                  <option value="interviewing">Interviewing</option>
                  <option value="offered">Offered 🎉</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleOpenCoverLetter(job)}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Cover Letter</span>
                </button>
                <button
                  onClick={() => deleteJob(job.id)}
                  title="Remove"
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cover Letter Generator Modal */}
      {selectedJobForLetter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm leading-tight text-white">
                  Tailored Cover Letter for {selectedJobForLetter.company}
                </h3>
                <p className="text-xs text-indigo-300 mt-0.5">{selectedJobForLetter.title}</p>
              </div>
              <button
                onClick={() => setSelectedJobForLetter(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
              {isGeneratingLetter ? (
                <div className="py-12 text-center space-y-3">
                  <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
                  <p className="text-xs font-semibold text-slate-700">
                    Drafting personalized high-converting cover letter...
                  </p>
                </div>
              ) : (
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
                  <MarkdownView content={generatedLetter} />
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Ready to paste into your application portal
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCopyLetter}
                  disabled={!generatedLetter || isGeneratingLetter}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
                >
                  {copiedLetter ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Letter</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Job Modal */}
      {showAddJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900">Track Custom Job Opportunity</h3>
              <button onClick={() => setShowAddJobModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCustomJob} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lead Software Engineer"
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stripe, OpenAI, Google"
                  value={newJobCompany}
                  onChange={(e) => setNewJobCompany(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={newJobLocation}
                    onChange={(e) => setNewJobLocation(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Salary Range</label>
                  <input
                    type="text"
                    value={newJobSalary}
                    onChange={(e) => setNewJobSalary(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Add to My Pipeline
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
