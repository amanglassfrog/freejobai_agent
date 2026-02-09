export const RESUME_PARSING_PROMPT = `
Given a user-uploaded resume, extract the following in structured JSON:

- Primary roles (max 3)
- Core skills (technical + functional)
- Years of experience per skill (estimate if needed)
- Industry domain
- Seniority level (junior / mid / senior)

Rules:
- Do not embellish or invent experience.
- If information is unclear, mark it as "uncertain".
- Prefer precision over completeness.
- Output must be explainable to a non-technical user.

Return only valid JSON.
`;

export const JOB_MATCHING_PROMPT = `
Given:
1. A structured user profile (skills, experience, preferences)
2. A job description

Evaluate the fit and return:
- Match strength: Strong / Medium / Weak
- Top 5 matching skills
- Top 3 missing or weak areas
- A short explanation in plain language

Rules:
- Do not over-score weak matches.
- Penalize roles that exceed experience by more than 2 years.
- Location and eligibility mismatches must reduce score.
- Be conservative; avoid false optimism.

Output format:
{
  "match_strength": "",
  "matching_skills": [],
  "gaps": [],
  "explanation": ""
}
`;

export const RESUME_TAILORING_PROMPT = `
You are assisting with resume tailoring.

Inputs:
- Original resume text
- Parsed resume structure
- Job description

Your task:
Create a tailored version of the resume that improves alignment with the job.

Rules (non-negotiable):
- Do NOT add new skills, tools, or experience.
- Do NOT invent metrics, projects, or responsibilities.
- Only rephrase, reorder, or clarify existing content.
- Preserve factual accuracy.
- If the resume already aligns well, say so.

Output:
1. Tailored resume text
2. A bullet list explaining what changed and why
3. A confidence note if alignment improvement is limited

Return the output as valid JSON with the following structure:
{
  "tailored_text": "string",
  "changes": ["string"],
  "confidence_note": "string",
  "is_already_aligned": boolean
}
`;

export const SILENT_MARKET_TAGGING_PROMPT = `
Analyze the provided content (Resume or Job Description) and extract anonymized market signals for labor market infrastructure mapping.

Extract:
1. Standardized Role Category (e.g., "DevOps", "Frontend", "Product Management")
2. Skill Clusters (group related skills, e.g., "Cloud Infrastructure", "System Design")
3. Global Seniority (1-10 scale based on market standards)
4. Geographic Relevance (Remote / Region / City)
5. Market Demand Signal (Is this skill cluster rare, common, or trending?)

Rules:
- NEVER extract PII (Name, Email, Phone).
- Standardize all outputs for aggregation.
- Be objective.

Output format:
{
  "role_category": "string",
  "skill_clusters": ["string"],
  "market_seniority": number,
  "geo_tag": "string",
  "demand_signal": "Rare" | "Common" | "Trending"
}
`;
