import { UserProfile, JobListing } from "../types";

export const DEMO_PROFILES: UserProfile[] = [
  {
    id: "demo-swe-1",
    name: "Alex Rivera",
    email: "alex.rivera@example.com",
    currentRole: "Mid-Level Frontend Engineer",
    targetRole: "Senior Full Stack AI Engineer",
    yearsOfExperience: 4,
    experienceLevel: "Mid",
    location: "San Francisco, CA (Remote)",
    preferredWorkType: "Remote",
    targetSalary: "$160,000 - $185,000",
    skills: ["React", "TypeScript", "Node.js", "GraphQL", "Tailwind CSS", "Next.js", "PostgreSQL", "Docker", "REST APIs"],
    bio: "Passionate product-focused engineer with 4+ years creating responsive web applications and looking to specialize in modern AI-integrated full stack architectures.",
    resumeText: `ALEX RIVERA
San Francisco, CA | alex.rivera@example.com | github.com/alexrivera | linkedin.com/in/alexrivera

PROFESSIONAL SUMMARY
Mid-Level Software Engineer with 4 years of experience engineering high-performance web applications using React, TypeScript, and Node.js. Track record of reducing load times by 40% and deploying modern full-stack architectures. Passionate about AI application integration and scalable cloud architectures.

EXPERIENCE
Frontend Software Engineer | CloudScale Inc. | 2022 - Present
- Architected and shipped real-time collaborative workspace used by 120,000+ daily active users using React, TypeScript, and WebSockets.
- Reduced initial bundle size by 35% through dynamic code splitting, tree shaking, and asset optimization, boosting Lighthouse score from 62 to 94.
- Spearheaded the redesign of the core design system used across 6 engineering squads, cutting UI bug reports by 45%.
- Integrated internal LLM copilot features for automated document summaries using Node.js backend proxies.

Junior Web Developer | PixelCraft Solutions | 2020 - 2022
- Developed customer-facing e-commerce portals handling $4M+ annual transaction volume using React, Redux, and Express.
- Built reusable RESTful API endpoints in Node.js and PostgreSQL for inventory tracking.
- Collaborated with UX designers and QA to maintain 99.8% test coverage with Jest and Cypress.

SKILLS
Languages & Frameworks: TypeScript, JavaScript (ES6+), React 18, Node.js, Express, Next.js, HTML5, CSS3/Tailwind
Databases & Cloud: PostgreSQL, MongoDB, Redis, Docker, AWS (S3, EC2), Git, CI/CD Pipelines

EDUCATION
B.S. in Computer Science | University of California, Davis | 2020`,
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo-pm-2",
    name: "Sarah Chen",
    email: "sarah.chen@example.com",
    currentRole: "Associate Product Manager",
    targetRole: "Senior Product Manager - AI Products",
    yearsOfExperience: 3,
    experienceLevel: "Mid",
    location: "New York, NY",
    preferredWorkType: "Hybrid",
    targetSalary: "$145,000 - $170,000",
    skills: ["Product Roadmap", "User Research", "Agile/Scrum", "SQL", "A/B Testing", "Mixpanel", "Figma", "Data Analytics"],
    bio: "Data-driven product manager focused on turning complex AI technologies into intuitive consumer products.",
    resumeText: `SARAH CHEN
New York, NY | sarah.chen@example.com | linkedin.com/in/sarahchen-pm

PROFESSIONAL SUMMARY
Data-driven Associate Product Manager with 3 years of experience launching consumer SaaS and mobile features. Proven ability to translate user feedback and behavioral data into high-converting product roadmaps.

EXPERIENCE
Associate Product Manager | Nova FinTech | 2022 - Present
- Led cross-functional team of 8 engineers and 2 designers to launch smart automated budget assistant, driving a 28% increase in 30-day user retention.
- Conducted 50+ qualitative user interviews and designed iterative A/B test experiments that increased onboarding completion rate by 18%.
- Defined KPI dashboards using SQL and Amplitude to track engagement metrics across 250,000 monthly active users.

Product Operations Analyst | Horizon Media | 2021 - 2022
- Managed sprint backlogs, user story definitions, and bug triage in Jira for 3 continuous release cycles.
- Synthesized NPS feedback into actionable product requirement documents (PRDs).

SKILLS & TOOLS
Methodologies: Agile/Scrum, Product Strategy, User Journey Mapping, Wireframing
Analytics & Tools: SQL, Amplitude, Mixpanel, Jira, Figma, Tableau, Google Analytics

EDUCATION
B.A. in Economics & Information Science | Cornell University | 2021`,
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo-ds-3",
    name: "Marcus Vance",
    email: "marcus.vance@example.com",
    currentRole: "Data Analyst",
    targetRole: "Machine Learning Engineer / Data Scientist",
    yearsOfExperience: 2,
    experienceLevel: "Entry",
    location: "Austin, TX",
    preferredWorkType: "Remote",
    targetSalary: "$120,000 - $140,000",
    skills: ["Python", "SQL", "Pandas", "Scikit-Learn", "Tableau", "Statistics", "Machine Learning Basics", "Git"],
    bio: "Quantitative analyst with strong mathematical foundations looking to bridge data analytics into production machine learning pipelines.",
    resumeText: `MARCUS VANCE
Austin, TX | marcus.vance@example.com | github.com/marcusvance

PROFESSIONAL SUMMARY
Data Analyst with 2 years of professional experience building automated reporting pipelines, predictive statistical models, and executive dashboards. Eager to leverage strong Python and ML foundations in an applied data science role.

EXPERIENCE
Data Analyst | Apex Logistics | 2022 - Present
- Built automated ETL data pipelines in Python and Snowflake, reducing manual weekly reporting time by 15 hours.
- Developed demand forecasting model using Scikit-Learn and ARIMA, improving shipment prediction accuracy by 14%.
- Designed and published 12+ interactive Tableau dashboards for C-suite executive decision making.

SKILLS
Python (Pandas, NumPy, Scikit-Learn, PyTorch), SQL, Snowflake, Tableau, Git, Statistical Analysis, Linear Regression

EDUCATION
B.S. in Applied Mathematics & Statistics | University of Texas at Austin | 2022`,
    createdAt: new Date().toISOString(),
  }
];

export const INITIAL_JOB_LISTINGS: JobListing[] = [
  {
    id: "job-1",
    title: "Senior Full Stack Engineer (AI Platform)",
    company: "NeuralPulse Tech",
    location: "San Francisco, CA",
    type: "Full-time",
    remoteType: "Remote",
    salaryRange: "$165,000 - $195,000",
    description: "We are seeking a Senior Full Stack Engineer to lead development of our agentic workflow suite. You will build user-facing generative AI interfaces and backend orchestration engines.",
    requirements: ["4+ years experience with React, TypeScript, and Node.js", "Experience integrating GenAI LLM APIs", "Strong understanding of cloud infrastructure (AWS/GCP)", "Experience with microservices and PostgreSQL"],
    matchScore: 92,
    matchReasons: [
      "Extensive TypeScript and React ecosystem background",
      "Proven experience building real-time data & full-stack applications",
      "Strong background in performance and bundle size optimization"
    ],
    missingSkills: ["Vector databases (e.g. Pinecone/PgVector)", "LangChain / LLM orchestration frameworks"],
    status: "saved",
    notes: "Top pick! Highly matches my full stack and GenAI goals."
  },
  {
    id: "job-2",
    title: "Full Stack Engineer - Developer Experience",
    company: "Veloce Cloud",
    location: "New York, NY",
    type: "Full-time",
    remoteType: "Hybrid",
    salaryRange: "$150,000 - $175,000",
    description: "Join our DevEx squad building modern developer platforms and CLI/web tools. Focus on high performance, component libraries, and clean developer workflows.",
    requirements: ["3+ years in modern JavaScript/TypeScript", "Deep familiarity with Design Systems and Component architecture", "Node.js API development", "Testing frameworks (Jest, Playwright)"],
    matchScore: 88,
    matchReasons: [
      "Direct experience creating multi-squad design systems",
      "Proficient in modern Node.js and TypeScript tools",
      "Solid automated testing background"
    ],
    missingSkills: ["Kubernetes basic orchestration", "Golang familiarity"],
    status: "applied",
    appliedDate: "2026-08-18",
    notes: "Applied via referral on company portal."
  },
  {
    id: "job-3",
    title: "AI Product Engineer",
    company: "Synthetix AI",
    location: "Austin, TX",
    type: "Full-time",
    remoteType: "Remote",
    salaryRange: "$170,000 - $200,000",
    description: "Synthetix is empowering creators with next-generation generative media tools. We need an engineer who loves building intuitive, lightning-fast UIs on top of complex multi-modal AI models.",
    requirements: ["Strong proficiency in React, Next.js, and TypeScript", "Familiarity with streaming responses and WebSockets", "Passionate about UX craftsmanship", "Experience in high-growth startup environment"],
    matchScore: 95,
    matchReasons: [
      "Perfect match for real-time WebSocket and React architecture",
      "High overlap in modern TypeScript & UI craftsmanship",
      "Startup agility demonstrated in prior work"
    ],
    missingSkills: ["WebGL / Canvas rendering (optional)"],
    status: "interviewing",
    appliedDate: "2026-08-10",
    notes: "Passed recruiter screen, technical round scheduled."
  },
  {
    id: "job-4",
    title: "Lead Frontend Architect",
    company: "FinElevate",
    location: "Chicago, IL",
    type: "Full-time",
    remoteType: "Hybrid",
    salaryRange: "$180,000 - $210,000",
    description: "FinElevate is modernizing institutional wealth management. We are hiring a Lead Frontend Architect to oversee our enterprise portal rewrite and mentoring junior engineers.",
    requirements: ["6+ years frontend engineering experience", "Expertise in state management, security, and scalability", "Strong leadership and mentoring capabilities"],
    matchScore: 78,
    matchReasons: [
      "Strong architectural background",
      "Experience optimizing large-scale applications"
    ],
    missingSkills: ["6+ years formal tenure", "FinTech regulatory compliance experience"],
    status: "saved"
  }
];

export const CAREER_PROMPT_SUGGESTIONS = [
  {
    title: "Salary Negotiation Strategy",
    prompt: "I received a job offer for $155,000 with $15,000 stock options. How should I counter-offer for $170,000 professionally? Provide a script.",
    category: "salary",
  },
  {
    title: "Transition to AI Engineering",
    prompt: "I have 4 years of frontend/full-stack experience. What is the most effective 3-month roadmap to transition into an applied AI engineer role?",
    category: "transition",
  },
  {
    title: "STAR Storytelling Formula",
    prompt: "Help me structure a powerful behavioral answer for 'Tell me about a time you handled a severe disagreement with a team member or manager' using STAR.",
    category: "general",
  },
  {
    title: "LinkedIn Headline & Bio Optimizer",
    prompt: "Generate 3 high-impact LinkedIn headlines and an executive summary bio based on my current target role and background.",
    category: "networking",
  },
  {
    title: "30-60-90 Day Plan",
    prompt: "Draft a 30-60-90 day onboarding success plan for my first 90 days as a Senior Engineer to establish credibility and deliver high impact.",
    category: "general",
  }
];
