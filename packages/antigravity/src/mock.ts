import { ParsedResume } from './parser';
import { MatchResult } from './matcher';
import { TailoringResult } from './tailor';

export const MOCK_RESUME_DATA: ParsedResume = {
    primary_roles: ["Senior Backend Engineer", "Technical Lead"],
    core_skills: {
        technical: ["Node.js", "TypeScript", "PostgreSQL", "Docker", "AWS"],
        functional: ["Team Leadership", "System Architecture", "Agile Methodologies"]
    },
    years_of_experience: {
        "Node.js": 6,
        "TypeScript": 4,
        "AWS": 3
    },
    industry_domain: "FinTech / SaaS",
    seniority_level: "senior",
    uncertainties: ["Specific version of AWS used in 2021"]
};

export const MOCK_MATCH_RESULT: MatchResult = {
    match_strength: "Medium",
    matching_skills: ["Node.js", "PostgreSQL", "System Architecture"],
    gaps: ["Kubernetes", "Go (Golang)", "Prior experience with trading engines"],
    explanation: "You have the senior-level architecture experience and backend expertise they want, but the job specifically requires Go and Kubernetes, which are not listed on your resume."
};

export const MOCK_TAILORING_RESULT: TailoringResult = {
    tailored_text: "...(Tailored Resume Header)...\n\nSUMMARY\nSenior Backend Engineer with 6+ years of experience building scalable systems in FinTech. Expert in Node.js and TypeScript with a strong focus on Cloud Infrastructure and Distributed Systems.\n\nEXPERIENCE\n...(Reordered bullet points highlighting system design and API performance)...",
    changes: [
        "Moved 'System Architecture' to the top of Core Strengths.",
        "Rephrased API development work to emphasize 'High-Throughput Distributed Systems' to match the JD's focus.",
        "Brought forward experience with microservices deployments (Docker) to address the lack of Kubernetes."
    ],
    confidence_note: "I successfully highlighted your architecture skills, but cannot bridge the Go/Kubernetes gap without inventing experience. Recommending you emphasize your ability to learn new languages quickly in the interview.",
    is_already_aligned: false
};
