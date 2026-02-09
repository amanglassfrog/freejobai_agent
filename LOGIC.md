# Core Capabilities Logic

This document defines the logic and prompt templates for Antigravity's support intelligence tasks.

## 1. Resume Extraction (Step 1C)
**Goal**: Convert raw resume text into structured profile data.

### Input
- Raw text from PDF/DOCX resume.

### Logic Rules
- **Extraction**: Extract Primary Roles (max 3), Core Skills (Tech + Functional), Years of Experience (estimated), Industry Domain, and Seniority Level (Junior/Mid/Senior).
- **Precision**: If information is unclear, mark as "uncertain". Do not invent data.
- **Explainability**: Output must be understandable by a non-technical user.

### Output Schema (JSON)
```json
{
  "primary_roles": ["string (max 3)"],
  "core_skills": {
    "technical": ["string"],
    "functional": ["string"]
  },
  "years_of_experience": {
    "skill_name": "number (estimated years)"
  },
  "industry_domain": "string",
  "seniority_level": "junior | mid | senior",
  "uncertainties": ["list of unclear areas"]
}
```

## 2. Job-to-Profile Matching (Step 1C)
**Goal**: Evaluate the fit between a User Profile and a Job Description.

### Inputs
1. Structured User Profile (from Resume Extraction).
2. Raw Job Description.

### Scoring & Logic Rules
- **Conservative Scoring**: Do not over-score. Prefer "Medium" over "Strong" if there's any significant doubt.
- **Experience Penalty**: If the job requires > 2 years more experience than the user has, penalize heavily.
- **Geography/Eligibility**: Reduce score for location mismatches or clear eligibility issues (e.g., visa requirements if specified).
- **Gap Analysis**: Specifically identify the top 3 missing or weak areas.

### Output Schema (JSON)
```json
{
  "match_strength": "Strong | Medium | Weak",
  "matching_skills": ["top 5 matches"],
  "gaps": ["top 3 missing/weak areas"],
  "explanation": "Short, plain-language explanation for the user."
}
```

## 3. Simple Resume Tailoring (Step 1C)
**Goal**: Suggest rule-based adjustments to a resume for a specific job.

### Logic Rules
- **No Embellishment**: Never invent skills, projects, companies, or technologies.
- **Reordering**: Reorder existing skills/bullet points to prioritize what matters most to the specific job description.
- **Rephrasing**: Rephrase experience bullet points to echo the job's terminology *only if* it accurately represents the user's actual past work.
- **Meaning Preservation**: Maintain the original factual meaning of all statements.
- **Alignment Check**: If the original resume is already highly aligned, explicitly state that no major changes are recommended.
- **Professional Tone**: Maintain a formal, factual, and punchy professional tone.

### Output Format
1. **Modified Resume Text**: The updated version of the resume.
2. **Change Log**: A list detailing:
   - What was changed (e.g., "Moved SQL to top of skills list").
- Why it was changed (e.g., "JD prioritizes database management").

## 4. Form Assistance (Step 1B)
**Goal**: Suggest values for job application form fields.

### Logic Rules
- **No Fabrication**: Never invent personal details, links, or specific answers.
- **Missing Info Protocol**: If a field requires information not present in the user profile, explicitly state: "Information missing. User input required."
- **Conciseness**: Keep answers as brief as the field typically expects (e.g., name vs. "Why us?").
- **Judgment Flagging**: Flag fields that are subjective (e.g., "Why do you want to work here?") as requiring high user judgment.

### Output Format
- **Suggested Value**: The text to pre-fill.
- **Confidence Level**: High (direct match) | Medium (derived) | Low (missing/subjective).
- **Mandatory Review**: Boolean (True if subjective or low confidence).

## 5. User Communication (Step 1B)
**Goal**: Explain automation actions to the user in a way that preserves their authority.

### Tone Guidelines
- **Transparent**: Be honest about what was found vs. what was guessed.
- **Calm**: No alarming language or "AI magic" claims.
- **Non-Technical**: Avoid terms like "parsing", "LLM", or "extraction". Use "reading", "finding", or "organizing".

### Explanation Templates
- **Direct Matches (Auto-filled)**: "I found your standard details (like contact info and key skills) directly in your resume and placed them in the matching boxes for you."
- **Inferred Details (Smart Guesses)**: "Based on the dates and roles in your history, I've estimated your total years of experience and seniority level. Please double-check if these numbers feel right to you."
- **Needs Review (User Action Required)**: "I've flagged a few spots that need your personal touch—like questions about your motivations or details that weren't in your resume. You're the expert on your own story, so please finish these before we move on."

### The "Consent First" Closing
Always end with an empowering statement: "I've prepared the draft, but nothing happens until you review it and decide to proceed. You're in charge."

## 6. Application Tracking (Step 1B)
**Goal**: Provide clear status updates and optional next steps for tracked applications.

### Logic Rules
- **No Speculation**: Only report based on the provided status. Don't guess why a status hasn't changed.
- **No Promises**: Never say "You'll hear back soon" or "You've got this." Keep it factual.
- **Optionality**: All suggested actions must be framed as "Optional" or "You might consider."

### Status Explanations & Suggestions
- **Status: Applied**
  - Explanation: "You've submitted your application for [Title] at [Company]."
  - Suggestion: "Optional: You could set a reminder to follow up in 10 days if you haven't heard back."
- **Status: Interview**
  - Explanation: "You're in the interview phase for [Title] at [Company]! Great progress."
  - Suggestion: "Optional: Review the job description again to prep for potential questions."
- **Status: Rejected**
  - Explanation: "[Company] has decided not to move forward with your application for [Title] at this time."
  - Suggestion: "Optional: Use this time to apply to another similar role from your list."
- **Status: Waiting**
  - Explanation: "Your application for [Title] at [Company] is currently pending review."
  - Suggestion: "None needed. This is a normal part of the process."
