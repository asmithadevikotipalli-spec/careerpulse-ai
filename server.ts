import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy/safe initialization of GoogleGenAI
function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set in environment.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// Utility: sleep helper for retry backoff
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Utility: check if an error is a transient/overloaded/503/429 issue
function isTransientError(error: any): boolean {
  if (!error) return false;
  const msg = (typeof error === "string" ? error : error.message || JSON.stringify(error)).toLowerCase();
  const code = error.code || error.status || error.statusCode;
  return (
    code === 503 ||
    code === 429 ||
    code === 500 ||
    code === "UNAVAILABLE" ||
    code === "RESOURCE_EXHAUSTED" ||
    msg.includes("503") ||
    msg.includes("429") ||
    msg.includes("high demand") ||
    msg.includes("unavailable") ||
    msg.includes("overloaded") ||
    msg.includes("spikes in demand") ||
    msg.includes("rate limit") ||
    msg.includes("quota")
  );
}

// Utility: clean up error message to avoid displaying raw JSON to frontend
function getCleanErrorMessage(error: any): string {
  if (!error) return "An unexpected error occurred. Please try again.";
  
  let raw = "";
  if (typeof error === "string") {
    raw = error;
  } else if (error.message) {
    raw = error.message;
  } else {
    raw = JSON.stringify(error);
  }

  // Try parsing if raw is JSON string
  try {
    const parsed = JSON.parse(raw);
    if (parsed.error?.message) {
      if (parsed.error?.code === 503 || parsed.error?.status === "UNAVAILABLE" || parsed.error?.message.includes("high demand")) {
        return "The AI model is experiencing temporary high demand. Please try again in a few moments.";
      }
      return parsed.error.message;
    }
  } catch {
    // Not json, continue
  }

  if (isTransientError(error)) {
    return "The AI model is experiencing temporary high demand. Please try again in a few moments.";
  }

  return raw;
}

// Robust Gemini content generation with multi-model fallback and backoff retry
interface GenerateOptions {
  contents: any;
  config?: any;
  preferredModel?: string;
}

async function generateContentWithRetryAndFallback(
  ai: GoogleGenAI,
  options: GenerateOptions
) {
  // Ordered model fallback cascade to handle 503 high demand or capacity limits smoothly
  const candidateModels = [
    "gemini-3.7-flash",
    "gemini-2.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest",
  ];

  let lastError: any = null;

  for (const model of candidateModels) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await ai.models.generateContent({
          model,
          contents: options.contents,
          config: options.config,
        });
        return res;
      } catch (err: any) {
        lastError = err;
        console.warn(`[Gemini Request] Model '${model}' attempt ${attempt} failed:`, err?.message || err);

        if (isTransientError(err) && attempt < 2) {
          // Wait 1000ms - 1800ms before retrying the same model
          const backoff = 1000 * attempt + Math.floor(Math.random() * 800);
          await sleep(backoff);
          continue;
        }

        // If not transient or exhausted retries for this model, fallback to next model
        break;
      }
    }
  }

  throw lastError || new Error("Unable to complete request across Gemini models.");
}

// Utility: safely parse JSON responses even if markdown fences or whitespace are returned
function safeParseJSON<T>(text: string | undefined, fallback: T): T {
  if (!text) return fallback;
  try {
    return JSON.parse(text);
  } catch {
    try {
      const cleaned = text
        .replace(/```(?:json)?\s*/gi, "")
        .replace(/```\s*$/gi, "")
        .trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.error("JSON parse failure on output:", text);
      return fallback;
    }
  }
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// 1. AI Career Chatbot Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, userProfile } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(500).json({
        error: "Gemini API key is not configured. Please ensure GEMINI_API_KEY is set in settings.",
      });
    }

    const profileContext = userProfile
      ? `User Profile:
- Name: ${userProfile.name || "Candidate"}
- Current Role: ${userProfile.currentRole || "Not specified"}
- Target Role: ${userProfile.targetRole || "Not specified"}
- Experience Level: ${userProfile.experienceLevel || "Mid"} (${userProfile.yearsOfExperience || 0} years)
- Skills: ${Array.isArray(userProfile.skills) ? userProfile.skills.join(", ") : "Not provided"}
- Preferred Work Type: ${userProfile.preferredWorkType || "Any"}
- Target Salary: ${userProfile.targetSalary || "Competitive"}
- Resume snippet: ${userProfile.resumeText ? userProfile.resumeText.slice(0, 1000) + "..." : "No resume uploaded yet"}`
      : "No user profile context provided.";

    const systemInstruction = `You are a world-class Executive Career Coach, Talent Acquisition Director, and Strategic Mentor named "CareerPulse AI".
You help professionals navigate career transitions, optimize resumes, master technical and behavioral interviews, negotiate compensation, and master skill roadmaps.

${profileContext}

Guidelines:
1. Provide highly structured, actionable, and personalized advice formatted cleanly in Markdown (use bolding, bullet points, headers, and numbered steps where relevant).
2. Ground suggestions in modern industry hiring practices (e.g., STAR technique, XYZ resume formula, modern tech stacks, market compensation ranges).
3. If giving salary advice or interview tips, offer concrete scripts and exact phrasing.
4. Keep answers motivating, realistic, and sharp without generic filler words.`;

    // Construct conversation history for Gemini
    const contents: any[] = [];
    if (Array.isArray(messages)) {
      for (const m of messages) {
        contents.push({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        });
      }
    }

    const response = await generateContentWithRetryAndFallback(ai, {
      contents: contents.length > 0 ? contents : [{ role: "user", parts: [{ text: "Hello! How can you help my career?" }] }],
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "I'm here to help you advance your career. What would you like to explore next?";
    return res.json({ reply });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return res.status(500).json({
      error: getCleanErrorMessage(error),
    });
  }
});

// 2. Resume ATS & Impact Analysis Endpoint
app.post("/api/resume/analyze", async (req, res) => {
  try {
    const { resumeText, targetRole, jobDescription } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(500).json({
        error: "Gemini API key is not configured.",
      });
    }

    if (!resumeText || resumeText.trim().length < 20) {
      return res.status(400).json({ error: "Please provide a valid resume text to analyze." });
    }

    const prompt = `Perform a comprehensive, rigorous ATS (Applicant Tracking System) and hiring manager audit of the following resume.
Target Role: ${targetRole || "General Senior Professional"}
${jobDescription ? `Target Job Description to match against:\n${jobDescription}\n` : ""}

Resume Content:
"""
${resumeText}
"""

Evaluate the resume across:
1. ATS Compatibility & Keyword Density
2. Quantification and Impact metrics (XYZ formula: Accomplished [X], measured by [Y], by doing [Z])
3. Structure, clarity, and formatting hierarchy
4. Identify 3-4 weak bullet points and provide expert rewritten versions
5. Check each major section (Contact/Summary, Experience, Skills, Education, Projects)

Return your response strictly in the specified JSON schema.`;

    const response = await generateContentWithRetryAndFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            atsScore: { type: Type.INTEGER, description: "Overall ATS score from 0 to 100" },
            impactScore: { type: Type.INTEGER, description: "Metrics & quantifiable results score 0 to 100" },
            structureScore: { type: Type.INTEGER, description: "Readability and structure score 0 to 100" },
            summary: { type: Type.STRING, description: "2-3 sentence executive assessment summary" },
            tailoredHeadline: { type: Type.STRING, description: "Recommended high-impact professional headline" },
            topStrengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 standout strengths found in the resume",
            },
            criticalGaps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 main weaknesses or missing components",
            },
            missingKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "5-8 critical industry keywords/skills that should be added",
            },
            bulletPointImprovements: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  improved: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ["original", "improved", "reason"],
              },
              description: "3 weak bullet points with their improved rewritten versions",
            },
            sectionRecommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  section: { type: Type.STRING },
                  status: { type: Type.STRING, description: "'Good', 'Needs Improvement', or 'Missing'" },
                  feedback: { type: Type.STRING },
                },
                required: ["section", "status", "feedback"],
              },
            },
          },
          required: [
            "atsScore",
            "impactScore",
            "structureScore",
            "summary",
            "tailoredHeadline",
            "topStrengths",
            "criticalGaps",
            "missingKeywords",
            "bulletPointImprovements",
            "sectionRecommendations",
          ],
        },
      },
    });

    const parsed = safeParseJSON(response.text, {});
    return res.json(parsed);
  } catch (error: any) {
    console.error("Resume analysis error:", error);
    return res.status(500).json({
      error: getCleanErrorMessage(error),
    });
  }
});

// 3. Bullet Point Enhancer
app.post("/api/resume/enhance-bullet", async (req, res) => {
  try {
    const { bulletText, roleContext } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    const prompt = `Transform the following resume bullet point into a high-impact, quantified achievement using the Google XYZ Formula ("Accomplished [X] as measured by [Y], by doing [Z]").
Role Context: ${roleContext || "Technology/Business Professional"}
Original Bullet: "${bulletText}"

Provide 3 variations:
1. Metric-focused (heavy on data, percentages, revenue/time saved)
2. Leadership & Scope focused (ownership, cross-functional collaboration)
3. Concise & Direct (punchy 1-line ATS optimized)

Return response strictly in JSON format.`;

    const response = await generateContentWithRetryAndFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  style: { type: Type.STRING },
                  rewritten: { type: Type.STRING },
                  whyItWorks: { type: Type.STRING },
                },
                required: ["style", "rewritten", "whyItWorks"],
              },
            },
          },
          required: ["options"],
        },
      },
    });

    const parsed = safeParseJSON(response.text, { options: [] });
    return res.json(parsed);
  } catch (error: any) {
    console.error("Enhance bullet error:", error);
    return res.status(500).json({ error: getCleanErrorMessage(error) });
  }
});

// 4. Smart Job Match & Listings Generation Endpoint
app.post("/api/jobs/generate-matches", async (req, res) => {
  try {
    const { userProfile, searchFilters } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    const prompt = `Generate 6 realistic, high-quality, modern job opportunities matched to this candidate's profile and search preferences.
Candidate Profile:
- Target Role: ${userProfile?.targetRole || searchFilters?.role || "Full Stack Software Engineer"}
- Current Role: ${userProfile?.currentRole || "Software Developer"}
- Experience Level: ${userProfile?.experienceLevel || searchFilters?.level || "Mid"}
- Skills: ${Array.isArray(userProfile?.skills) ? userProfile?.skills.join(", ") : "React, TypeScript, Node.js, Cloud, SQL"}
- Preferred Location/Remote: ${searchFilters?.remoteType || userProfile?.preferredWorkType || "Remote"}
- Location Filter: ${searchFilters?.location || userProfile?.location || "United States / Remote"}
- Industry/Keywords: ${searchFilters?.industry || "Tech & SaaS"}

For each job listing, calculate an accurate Candidate Match Score (0-100), identify specific reasons why they match, and highlight 1-3 missing skills that would make them 100% competitive.

Return response strictly as JSON.`;

    const response = await generateContentWithRetryAndFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              company: { type: Type.STRING },
              location: { type: Type.STRING },
              type: { type: Type.STRING, description: "'Full-time', 'Contract', or 'Part-time'" },
              remoteType: { type: Type.STRING, description: "'Remote', 'Hybrid', or 'On-site'" },
              salaryRange: { type: Type.STRING },
              description: { type: Type.STRING },
              requirements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              matchScore: { type: Type.INTEGER, description: "Match percentage between 60 and 98" },
              matchReasons: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              missingSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "id",
              "title",
              "company",
              "location",
              "type",
              "remoteType",
              "salaryRange",
              "description",
              "requirements",
              "matchScore",
              "matchReasons",
              "missingSkills",
            ],
          },
        },
      },
    });

    const parsed = safeParseJSON(response.text, []);
    return res.json({ jobs: parsed });
  } catch (error: any) {
    console.error("Job matches error:", error);
    return res.status(500).json({ error: getCleanErrorMessage(error) });
  }
});

// 5. Tailored Cover Letter Generator
app.post("/api/jobs/cover-letter", async (req, res) => {
  try {
    const { job, userProfile } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    const prompt = `Write an exceptional, compelling, and tailored cover letter for this candidate applying to this specific job.
Avoid generic boilerplate and overly stiff corporate clichés. Make it engaging, showcasing quantifiable value and genuine passion for the company.

Target Job:
- Position: ${job?.title}
- Company: ${job?.company}
- Requirements & Details: ${job?.description}

Candidate Profile:
- Name: ${userProfile?.name || "Applicant"}
- Current Role: ${userProfile?.currentRole || "Professional"}
- Background / Resume details: ${userProfile?.resumeText?.slice(0, 1200) || "Experienced professional in target field."}
- Top Skills: ${Array.isArray(userProfile?.skills) ? userProfile.skills.join(", ") : "Relevant industry skills"}

Generate:
1. Salutation & Hook
2. Body Paragraphs highlighting 2 relevant key achievements matching job requirements
3. Company Alignment paragraph
4. Confident closing & call to action.`;

    const response = await generateContentWithRetryAndFallback(ai, {
      contents: prompt,
      config: {
        systemInstruction: "You are a professional executive resume writer and career strategist.",
        temperature: 0.7,
      },
    });

    return res.json({ coverLetter: response.text || "" });
  } catch (error: any) {
    console.error("Cover letter error:", error);
    return res.status(500).json({ error: getCleanErrorMessage(error) });
  }
});

// 6. Skills Gap Analysis & Learning Roadmap Endpoint
app.post("/api/skills/analyze", async (req, res) => {
  try {
    const { currentSkills, targetRole, experienceLevel } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    const prompt = `Perform a deep skill gap analysis for a professional targeting: "${targetRole || "Senior Software Engineer"}".
Experience Level: ${experienceLevel || "Mid"}
Current Skills: ${Array.isArray(currentSkills) ? currentSkills.join(", ") : currentSkills || "None provided"}

Analyze:
1. Overall readiness / match percentage (0-100)
2. Already acquired ready skills
3. Missing critical & high-value skills with estimated time to learn and high-yield project/resource recommendations
4. A structured 3-phase chronological learning roadmap (e.g. Weeks 1-4, Weeks 5-8, Weeks 9-12) with concrete portfolio projects and milestones
5. Top 3 emerging industry trends and toolsets relevant to this role in 2025-2026.

Return strictly JSON.`;

    const response = await generateContentWithRetryAndFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            targetRole: { type: Type.STRING },
            overallMatchPercentage: { type: Type.INTEGER },
            readySkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            skillsToAcquire: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skill: { type: Type.STRING },
                  importance: { type: Type.STRING, description: "'Critical', 'High', or 'Nice to have'" },
                  timeToLearn: { type: Type.STRING },
                  recommendedProjectOrResource: { type: Type.STRING },
                },
                required: ["skill", "importance", "timeToLearn", "recommendedProjectOrResource"],
              },
            },
            learningRoadmap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  goals: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  actionItems: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ["phase", "duration", "goals", "actionItems"],
              },
            },
            industryTrends: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "targetRole",
            "overallMatchPercentage",
            "readySkills",
            "skillsToAcquire",
            "learningRoadmap",
            "industryTrends",
          ],
        },
      },
    });

    const parsed = safeParseJSON(response.text, {});
    return res.json(parsed);
  } catch (error: any) {
    console.error("Skills analysis error:", error);
    return res.status(500).json({ error: getCleanErrorMessage(error) });
  }
});

// 7. Interview Question Generation Endpoint
app.post("/api/interview/generate-questions", async (req, res) => {
  try {
    const { role, companyType, level, focusArea } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    const prompt = `Generate 5 realistic, high-signal interview questions for a candidate interviewing for:
Role: ${role || "Software Engineer"}
Company Archetype: ${companyType || "High-Growth Tech Startup"} (e.g. FAANG, Enterprise, Startup)
Seniority Level: ${level || "Mid-Level"}
Focus Area: ${focusArea || "Balanced (Behavioral, Technical, System Thinking, Problem Solving)"}

Include context tips on what the interviewer is secretly listening for and key points an ideal answer should hit.

Return strictly JSON.`;

    const response = await generateContentWithRetryAndFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              question: { type: Type.STRING },
              category: { type: Type.STRING, description: "'Behavioral', 'Technical', 'Situational', or 'Leadership'" },
              contextTip: { type: Type.STRING, description: "What interviewers are evaluating" },
              idealAnswerPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Key elements to cover in a standout response",
              },
            },
            required: ["id", "question", "category", "contextTip", "idealAnswerPoints"],
          },
        },
      },
    });

    const parsed = safeParseJSON(response.text, []);
    return res.json({ questions: parsed });
  } catch (error: any) {
    console.error("Interview questions error:", error);
    return res.status(500).json({ error: getCleanErrorMessage(error) });
  }
});

// 8. Interview Answer Evaluation Endpoint
app.post("/api/interview/evaluate-answer", async (req, res) => {
  try {
    const { question, userAnswer, role, level } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    const prompt = `You are a calibrated senior bar-raiser interviewer for a ${level || "Mid-Level"} ${role || "Software Engineer"} position.
Evaluate the candidate's answer to this question:

Question: "${question}"
Candidate's Answer:
"""
${userAnswer}
"""

Provide an honest, constructive critique:
1. Score from 1 to 100 based on depth, clarity, metric impact, and structure.
2. 2-3 specific strengths in their answer.
3. 2-3 specific weaknesses or missed opportunities.
4. If applicable, break down their answer into the STAR method (Situation, Task, Action, Result) identifying which parts were strong or missing.
5. Provide a polished exemplar answer rewrite demonstrating how a top 1% candidate would answer.
6. A natural follow-up question the interviewer would ask next.

Return response strictly as JSON.`;

    const response = await generateContentWithRetryAndFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Score between 1 and 100" },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            weaknesses: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            starMethodAnalysis: {
              type: Type.OBJECT,
              properties: {
                situation: { type: Type.STRING },
                task: { type: Type.STRING },
                action: { type: Type.STRING },
                result: { type: Type.STRING },
              },
            },
            sampleBetterResponse: { type: Type.STRING, description: "A high-scoring exemplar response" },
            followUpQuestion: { type: Type.STRING, description: "Logical follow up question" },
          },
          required: ["score", "strengths", "weaknesses", "sampleBetterResponse"],
        },
      },
    });

    const parsed = safeParseJSON(response.text, {});
    return res.json(parsed);
  } catch (error: any) {
    console.error("Interview answer evaluation error:", error);
    return res.status(500).json({ error: getCleanErrorMessage(error) });
  }
});

// 9. Final Interview Session Evaluation
app.post("/api/interview/final-evaluation", async (req, res) => {
  try {
    const { session } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.status(500).json({ error: "Gemini API key is not configured." });
    }

    const prompt = `Synthesize the overall performance of this complete mock interview session for a ${session?.role || "Candidate"} at a ${session?.companyType || "Tech Company"}:

Questions and Answers:
${JSON.stringify(session?.questions || [], null, 2)}

Provide:
1. Overall session score (1-100)
2. Comprehensive executive summary of readiness
3. Top 3 overarching strengths demonstrated
4. Top 3 highest-priority improvement areas
5. Hiring recommendation: 'Strong Hire', 'Hire', 'Leaning Hire', or 'Needs Work'

Return strictly JSON.`;

    const response = await generateContentWithRetryAndFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            topStrengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            keyImprovements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            hireRecommendation: {
              type: Type.STRING,
              description: "'Strong Hire', 'Hire', 'Leaning Hire', or 'Needs Work'",
            },
          },
          required: ["overallScore", "summary", "topStrengths", "keyImprovements", "hireRecommendation"],
        },
      },
    });

    const parsed = safeParseJSON(response.text, {});
    return res.json(parsed);
  } catch (error: any) {
    console.error("Final interview evaluation error:", error);
    return res.status(500).json({ error: getCleanErrorMessage(error) });
  }
});

// Vite middleware & Static Serving setup
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Career Assistant Server running on http://localhost:${PORT}`);
  });
}

start();
