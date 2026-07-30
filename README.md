# resume_analyser
prompt used in antigraity



Build a polished, visually striking full-stack **AI Resume Analyzer** web application using **Next.js (App Router), TypeScript, and Tailwind CSS**, ready to deploy on Vercel.

The design should feel premium, modern, and highly aesthetic—use refined typography, tasteful gradients, polished cards, subtle animations, data visualizations, icons, progress indicators, and responsive layouts. Include attractive yet professional graphics or illustrations where they improve the experience, without making the interface cluttered. Prioritize a clear, visual dashboard that makes results easy to understand at a glance.

Users should be able to upload a resume in **PDF or DOCX** format, select a target job role, and choose a target company from major MNCs such as **TCS, Infosys, Google, Amazon, Microsoft, and Accenture**.

Core features:

- Extract resume text securely from uploaded PDF/DOCX files.
- Calculate an **ATS compatibility score from 0–100** using a deterministic rule-based or TF-IDF keyword-matching method. The numeric score must not rely solely on an LLM.
- Make ATS scoring company-aware, so the score and feedback meaningfully change based on the selected company and role.
- Display the score through engaging visual elements such as a circular score gauge, progress bars, radar/chart views, and a keyword-match summary.
- Show a clear score breakdown: keyword relevance, skills alignment, formatting/readability, and missing key terms.
- Use an LLM API only to generate personalized, actionable analysis text:
  - Resume strengths
  - Weaknesses or gaps
  - 3–5 concrete improvement suggestions
  - Top 3 recommended best-fit job roles
- Keep the LLM API key server-side in an environment variable (for example, `OPENAI_API_KEY`) and never expose it in the client.
- Create an elegant, responsive interface with drag-and-drop upload, role/company selectors, loading states, validation, error handling, and an easy-to-scan visual results dashboard.
- Add tasteful micro-interactions and transitions to make the experience feel smooth and refined.
- Include a sample `.env.example`, clear setup instructions, and Vercel deployment configuration.
- Structure the code cleanly with reusable components, API routes/server actions, and clear separation between resume parsing, score calculation, and LLM feedback generation.

Use realistic job-skill datasets and company-specific keyword weighting where appropriate. Ensure the app runs locally with standard Next.js commands and is production-ready for deployment on Vercel.
