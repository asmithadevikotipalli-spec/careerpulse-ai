import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { DEMO_PROFILES } from "../../data/mockData";
import {
  UserCheck,
  Save,
  CheckCircle2,
  Briefcase,
  Target,
  DollarSign,
  MapPin,
  FileText,
  Sparkles,
  RefreshCw,
  X,
} from "lucide-react";

export const ProfileTab: React.FC = () => {
  const { user, updateProfile, loginAsDemo } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [currentRole, setCurrentRole] = useState(user?.currentRole || "");
  const [targetRole, setTargetRole] = useState(user?.targetRole || "");
  const [yearsOfExperience, setYearsOfExperience] = useState(user?.yearsOfExperience || 3);
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel || "Mid");
  const [location, setLocation] = useState(user?.location || "Remote");
  const [preferredWorkType, setPreferredWorkType] = useState(user?.preferredWorkType || "Remote");
  const [targetSalary, setTargetSalary] = useState(user?.targetSalary || "$150,000 - $180,000");
  const [bio, setBio] = useState(user?.bio || "");
  const [resumeText, setResumeText] = useState(user?.resumeText || "");
  const [skills, setSkills] = useState<string[]>(user?.skills || []);
  const [newSkill, setNewSkill] = useState("");
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      email,
      currentRole,
      targetRole,
      yearsOfExperience: Number(yearsOfExperience),
      experienceLevel,
      location,
      preferredWorkType,
      targetSalary,
      bio,
      resumeText,
      skills,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    const trimmed = newSkill.trim();
    if (!skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
    }
    setNewSkill("");
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn pb-12">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <UserCheck className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Career Profile & Objectives</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Personalize your background and target milestones so all AI guidance, resume analysis, and interview simulations adapt to your career level.
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold animate-fadeIn">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile Saved!</span>
          </div>
        )}
      </div>

      {/* Preset Switcher Banner */}
      <div className="bg-slate-900 text-white p-4 sm:p-5 rounded-2xl shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4" />
            <span>Quick-Switch Preset Candidates (For Instant Testing)</span>
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {DEMO_PROFILES.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                loginAsDemo(p.id);
                setName(p.name);
                setEmail(p.email);
                setCurrentRole(p.currentRole);
                setTargetRole(p.targetRole);
                setYearsOfExperience(p.yearsOfExperience);
                setExperienceLevel(p.experienceLevel);
                setLocation(p.location);
                setPreferredWorkType(p.preferredWorkType);
                setTargetSalary(p.targetSalary);
                setBio(p.bio);
                setResumeText(p.resumeText);
                setSkills(p.skills);
              }}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                user?.id === p.id
                  ? "bg-indigo-600 border-indigo-400 text-white shadow-xs"
                  : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
              }`}
            >
              <div className="text-xs font-bold">{p.name}</div>
              <div className="text-[11px] opacity-80">{p.targetRole}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="space-y-4">
          <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            1. Core Identity & Experience
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Role / Title</label>
              <input
                type="text"
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Years of Experience</label>
              <input
                type="number"
                min="0"
                max="40"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            2. Target Career Goals & Compensation
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Role</label>
              <input
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Seniority Tier</label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as any)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 text-slate-900 bg-white"
              >
                <option value="Entry">Entry-Level (0-2 YOE)</option>
                <option value="Mid">Mid-Level (3-5 YOE)</option>
                <option value="Senior">Senior (6-9 YOE)</option>
                <option value="Lead">Staff / Principal / Lead (10+ YOE)</option>
                <option value="Executive">Director / VP / C-Level</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Total Compensation</label>
              <input
                type="text"
                value={targetSalary}
                onChange={(e) => setTargetSalary(e.target.value)}
                placeholder="e.g. $160,000 - $190,000"
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Work Arrangement Preference</label>
              <select
                value={preferredWorkType}
                onChange={(e) => setPreferredWorkType(e.target.value as any)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 text-slate-900 bg-white"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
                <option value="Any">Flexible / Any</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            3. Skills & Core Competencies
          </h3>

          <div className="flex flex-wrap gap-2">
            {skills.map((s, i) => (
              <span
                key={i}
                className="inline-flex items-center space-x-1.5 px-3 py-1 bg-slate-100 text-slate-800 rounded-lg text-xs font-medium border border-slate-200"
              >
                <span>{s}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(s)}
                  className="text-slate-400 hover:text-rose-600 ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add skill (e.g. Next.js, Kubernetes, System Design)..."
              className="px-3.5 py-2 text-xs rounded-lg border border-slate-300 flex-1 text-slate-900"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Add Skill
            </button>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            4. Saved Resume Text & Bio
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Professional Bio & Value Proposition
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Resume Text (Used across AI advisor and ATS review)
            </label>
            <textarea
              rows={6}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="w-full p-3 text-xs font-mono rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-slate-900 leading-relaxed"
            />
          </div>
        </div>

        <button
          id="btn-save-profile"
          type="submit"
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes & Sync Across CareerPulse</span>
        </button>
      </form>
    </div>
  );
};
