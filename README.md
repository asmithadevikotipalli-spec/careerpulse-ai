# CareerPulse AI

An intelligent, full-stack career and interview co-pilot powered by Google Gemini. CareerPulse AI helps job seekers audit resumes for ATS compatibility, match with relevant roles, generate tailored cover letters, close skill gaps, and practice with realistic mock interviews—all from a single workspace.

---

## Features

- **Dashboard**: Centralized overview of career readiness, resume score, tracked jobs, and completed interview sessions.
- **AI Career Coach**: Interactive chat assistant (`react-markdown` formatted) that delivers personalized career advice and negotiation guidance based on your profile.
- **Resume ATS Review**:
  - Full resume analysis with ATS scoring, strengths, and actionable feedback (with optional job description matching).
  - One-click **bullet-point enhancer** to rewrite resume lines for higher impact.
- **Job Match & Tracker**:
  - AI-generated job matches tailored to your profile and filters.
  - Application pipeline tracker.
  - Custom **cover letter generator** for any matched role.
- **Skill Gap & Roadmap**: Analyzes your current skills against a target role and experience level to produce a personalized learning roadmap.
- **Mock Interview AI**:
  - Generates role-, level-, company-type-, and focus-area-specific interview questions.
  - Evaluates individual answers with structured feedback (STAR method focus).
  - Produces a final evaluation summary with overall score, strengths, improvements, and hire recommendation (`Strong Hire`, `Hire`, `Leaning Hire`, or `Needs Work`).
- **Profile & Goals**: Manage target role, experience level, skills, work preferences, and switch between built-in demo profiles (persisted in `localStorage`).
- **Resilient AI Backend**: Automatic retry with backoff and multi-model fallback (`gemini-3.7-flash` → `gemini-2.5-flash` → `gemini-3.1-flash-lite` → `gemini-flash-latest`) for smooth handling of transient `429`/`500`/`503` errors.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion (`framer-motion`), Lucide React, `react-markdown`, `canvas-confetti` |
| **Backend** | Node.js, Express 4, TypeScript (`tsx` in dev, `esbuild` bundle in prod) |
| **AI** | `@google/genai` (Gemini API) |
| **Config** | `dotenv` |

---

## Project Structure

```text
careerpulse-ai/
├── index.html                  # App entry HTML & metadata
├── server.ts                   # Express API server & Vite middleware / static serving
├── vite.config.ts              # Vite + React + Tailwind configuration
├── tsconfig.json               # TypeScript configuration
├── .env.example                # Environment variable template
├── package.json                # Dependencies & scripts
└── src/
    ├── App.tsx                 # Main application shell & tab routing
    ├── main.tsx                # React root mount
    ├── index.css               # Global styles (Tailwind v4)
    ├── types.ts                # Shared TypeScript interfaces
    ├── context/
    │   ├── AuthContext.tsx     # Local user session & demo profile management
    │   └── CareerDataContext.tsx # Shared career workspace state
    ├── data/
    │   └── mockData.ts         # Demo profiles & seed data
    └── components/
        ├── AuthModal.tsx       # Sign-in / registration / demo switcher modal
        ├── Header.tsx          # Top navigation header
        ├── Sidebar.tsx         # Workspace sidebar & readiness indicator
        ├── Common/MarkdownView.tsx
        ├── Dashboard/DashboardTab.tsx
        ├── Chat/ChatTab.tsx
        ├── Resume/ResumeTab.tsx
        ├── Jobs/JobsTab.tsx
        ├── Skills/SkillsTab.tsx
        ├── Interview/InterviewTab.tsx
        └── Profile/ProfileTab.tsx
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended; tested on v24)
- **npm**
- A **Gemini API key**

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/asmithadevikotipalli-spec/careerpulse-ai.git
   cd careerpulse-ai
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```
   > **Note:** `server.ts` calls `dotenv.config()`, which loads `.env` by default.

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open **http://localhost:3000** in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Express + Vite middleware dev server (`tsx server.ts`) on port `3000` |
| `npm run build` | Builds the frontend with Vite and bundles `server.ts` to `dist/server.cjs` with `esbuild` |
| `npm start` | Runs the production server (`node dist/server.cjs`) |
| `npm run preview` | Same as `npm start` — serves the built app from `dist/` |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes build artifacts (`dist` and `server.js`) |

---

## API Endpoints

All AI routes are served by `server.ts` and require `GEMINI_API_KEY` to be configured.

| Method | Endpoint | Request Body | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Health check endpoint |
| `POST` | `/api/chat` | `{ messages, userProfile }` | AI Career Coach chat response |
| `POST` | `/api/resume/analyze` | `{ resumeText, targetRole, jobDescription? }` | Full ATS resume audit & scoring |
| `POST` | `/api/resume/enhance-bullet` | `{ bulletText, roleContext }` | Rewrites a resume bullet point |
| `POST` | `/api/jobs/generate-matches` | `{ userProfile, searchFilters }` | Generates matched job listings |
| `POST` | `/api/jobs/cover-letter` | `{ job, userProfile }` | Generates a tailored cover letter |
| `POST` | `/api/skills/analyze` | `{ currentSkills, targetRole, experienceLevel }` | Skill gap analysis & learning roadmap |
| `POST` | `/api/interview/generate-questions` | `{ role, companyType, level, focusArea }` | Generates mock interview questions |
| `POST` | `/api/interview/evaluate-answer` | `{ question, userAnswer, role, level }` | Evaluates an interview answer |
| `POST` | `/api/interview/final-evaluation` | `{ session }` | Generates final interview summary & recommendation |

---

## Production Build

```bash
npm run build
NODE_ENV=production npm start
```

In Windows PowerShell:

```powershell
npm run build
$env:NODE_ENV="production"; npm start
```

---

## Notes

- Profile data and workspace state are currently stored client-side in `localStorage` (with preloaded demo profiles so you can explore the app immediately).
- Never commit your `.env` file or API keys to GitHub (`.env*` is already ignored in `.gitignore`, except `.env.example`).
