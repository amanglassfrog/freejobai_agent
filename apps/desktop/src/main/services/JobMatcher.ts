import OpenAI from 'openai';
import type { CVProfile } from './CVAnalyzer.js';
import type { Job } from './NaukriScraper.js';

export interface JobMatch {
    job: Job;
    matchPercentage: number;
    matchingSkills: string[];
    missingSkills: string[];
    explanation: string;
    recommendation: 'strong' | 'medium' | 'weak';
}

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || ''
});

export class JobMatcher {
    private cvProfile: CVProfile;

    constructor(cvProfile: CVProfile) {
        this.cvProfile = cvProfile;
    }

    async matchJobWithAI(job: Job): Promise<JobMatch> {
        console.log(`🤖 AI matching job: ${job.title} at ${job.company}`);

        try {
            const completion = await openai.chat.completions.create({
                model: 'gpt-4-turbo',
                messages: [
                    {
                        role: 'system',
                        content: `You are an expert job matching AI. Analyze how well a candidate's profile matches a job posting.

Calculate a match percentage (0-100) based on:
- Skills overlap (technical and functional)
- Experience level match
- Role alignment
- Industry fit

Return ONLY valid JSON in this exact format:
{
  "matchPercentage": 85,
  "matchingSkills": ["Skill 1", "Skill 2"],
  "missingSkills": ["Skill 3", "Skill 4"],
  "explanation": "Brief explanation of the match",
  "recommendation": "strong"
}

Recommendation levels:
- "strong": 70%+ match, highly recommended
- "medium": 50-69% match, worth considering
- "weak": <50% match, not recommended`
                    },
                    {
                        role: 'user',
                        content: `Candidate Profile:
- Roles: ${this.cvProfile.primary_roles.join(', ')}
- Technical Skills: ${this.cvProfile.core_skills.technical.join(', ')}
- Functional Skills: ${this.cvProfile.core_skills.functional.join(', ')}
- Experience: ${this.cvProfile.years_of_experience.total || 0} years
- Seniority: ${this.cvProfile.seniority_level}
- Industry: ${this.cvProfile.industry_domain}

Job Posting:
- Title: ${job.title}
- Company: ${job.company}
- Location: ${job.location}
- Experience Required: ${job.experience}
- Skills: ${job.skills.join(', ')}
- Description: ${job.description.substring(0, 500)}

Analyze the match and return JSON.`
                    }
                ],
                temperature: 0.3,
                response_format: { type: 'json_object' }
            });

            const responseText = completion.choices[0]?.message?.content;
            if (!responseText) {
                throw new Error('No response from OpenAI');
            }

            const aiMatch = JSON.parse(responseText);

            return {
                job,
                matchPercentage: aiMatch.matchPercentage || 0,
                matchingSkills: aiMatch.matchingSkills || [],
                missingSkills: aiMatch.missingSkills || [],
                explanation: aiMatch.explanation || 'No explanation provided',
                recommendation: aiMatch.recommendation || 'weak'
            };
        } catch (error) {
            console.error('❌ AI matching error:', error);
            // Fallback to rule-based matching
            return this.matchJobRuleBased(job);
        }
    }

    matchJobRuleBased(job: Job): JobMatch {
        // Fallback rule-based matching
        const allCandidateSkills = [
            ...this.cvProfile.core_skills.technical,
            ...this.cvProfile.core_skills.functional
        ].map(s => s.toLowerCase());

        const jobSkills = job.skills.map(s => s.toLowerCase());

        // Find matching skills
        const matchingSkills = jobSkills.filter(skill =>
            allCandidateSkills.some(candidateSkill =>
                candidateSkill.includes(skill) || skill.includes(candidateSkill)
            )
        );

        // Find missing skills
        const missingSkills = jobSkills.filter(skill =>
            !allCandidateSkills.some(candidateSkill =>
                candidateSkill.includes(skill) || skill.includes(candidateSkill)
            )
        );

        // Calculate match percentage
        const skillMatch = jobSkills.length > 0 ? (matchingSkills.length / jobSkills.length) * 60 : 0;

        // Experience match
        const candidateYears = this.cvProfile.years_of_experience.total || 0;
        const requiredYears = this.parseExperienceYears(job.experience);
        const experienceMatch = this.calculateExperienceMatch(candidateYears, requiredYears) * 20;

        // Role match
        const roleMatch = this.calculateRoleMatch(job.title) * 20;

        const matchPercentage = Math.round(skillMatch + experienceMatch + roleMatch);

        const recommendation: 'strong' | 'medium' | 'weak' =
            matchPercentage >= 70 ? 'strong' :
                matchPercentage >= 50 ? 'medium' : 'weak';

        const explanation = `${matchPercentage}% match based on ${matchingSkills.length}/${jobSkills.length} matching skills, ${candidateYears} years experience (required: ${requiredYears}), and role alignment.`;

        return {
            job,
            matchPercentage,
            matchingSkills,
            missingSkills,
            explanation,
            recommendation
        };
    }

    private parseExperienceYears(expString: string): number {
        const match = expString.match(/(\d+)/);
        return match && match[1] ? parseInt(match[1]) : 0;
    }

    private calculateExperienceMatch(candidate: number, required: number): number {
        if (required === 0) return 1;
        if (candidate >= required) return 1;
        return candidate / required;
    }

    private calculateRoleMatch(jobTitle: string): number {
        const jobTitleLower = jobTitle.toLowerCase();
        const candidateRoles = this.cvProfile.primary_roles.map(r => r.toLowerCase());

        for (const role of candidateRoles) {
            if (jobTitleLower.includes(role) || role.includes(jobTitleLower)) {
                return 1;
            }
        }

        return 0.5; // Partial match
    }

    async matchJobs(jobs: Job[], useAI: boolean = true): Promise<JobMatch[]> {
        console.log(`🎯 Matching ${jobs.length} jobs...`);

        const matches: JobMatch[] = [];

        for (const job of jobs) {
            try {
                const match = useAI ? await this.matchJobWithAI(job) : this.matchJobRuleBased(job);
                matches.push(match);
            } catch (error) {
                console.error(`Error matching job ${job.title}:`, error);
                // Skip this job
            }
        }

        // Sort by match percentage (descending)
        matches.sort((a, b) => b.matchPercentage - a.matchPercentage);

        console.log(`✅ Matched ${matches.length} jobs`);
        return matches;
    }
}
