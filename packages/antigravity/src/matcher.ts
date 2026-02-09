import { JOB_MATCHING_PROMPT } from './prompts';
import { ParsedResume } from './parser';

export interface MatchResult {
    match_strength: 'Strong' | 'Medium' | 'Weak';
    matching_skills: string[];
    gaps: string[];
    explanation: string;
}

export class JobMatcher {
    /**
     * Evaluates the fit between a parsed resume and a job description.
     * @param profile The structured user profile (from ResumeParser)
     * @param jobDescription The raw job description text
     */
    async match(profile: ParsedResume, jobDescription: string): Promise<MatchResult> {
        // 1. Prepare prompt
        const prompt = JOB_MATCHING_PROMPT;
        const input = `User Profile:\n${JSON.stringify(profile, null, 2)}\n\nJob Description:\n${jobDescription}`;

        // 2. Call Intelligence
        const response = await this.callIntelligence(prompt, input);

        // 3. Validation
        return this.validateResponse(response);
    }

    private async callIntelligence(prompt: string, input: string): Promise<string> {
        // TODO: Connect to backend LLM service
        throw new Error('Intelligence connection not implemented yet');
    }

    private validateResponse(response: string): MatchResult {
        try {
            const data = JSON.parse(response);

            // Ensure match_strength is one of the allowed values
            if (!['Strong', 'Medium', 'Weak'].includes(data.match_strength)) {
                data.match_strength = 'Weak'; // Conservative default
            }

            return data as MatchResult;
        } catch (e) {
            throw new Error('Failed to parse match result into valid JSON');
        }
    }
}
