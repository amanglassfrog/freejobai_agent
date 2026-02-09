import { RESUME_PARSING_PROMPT } from './prompts';

export interface ParsedResume {
    primary_roles: string[];
    core_skills: {
        technical: string[];
        functional: string[];
    };
    years_of_experience: Record<string, number>;
    industry_domain: string;
    seniority_level: 'junior' | 'mid' | 'senior';
    uncertainties?: string[];
}

export class ResumeParser {
    /**
     * Orchestrates the parsing of raw resume text using Antigravity intelligence.
     * @param rawText The extracted text from PDF/DOCX
     * @param userId The ID of the persistent user identity
     */
    async parse(rawText: string, userId: string): Promise<ParsedResume> {
        // 1. Prepare the payload for Antigravity (Prompt 1)
        const prompt = RESUME_PARSING_PROMPT;
        const input = `User ID: ${userId}\n\nResume Text:\n${rawText}`;

        // 2. Call Intelligence (In MVP, this points to our LLM endpoint)
        // For now, this is the logic flow. 
        const response = await this.callIntelligence(prompt, input);

        // 3. Validation & Confidence Check
        const parsed = this.validateResponse(response);

        return parsed;
    }

    private async callIntelligence(prompt: string, input: string): Promise<string> {
        // TODO: Connect to backend LLM service (e.g., OpenAI/Gemini/Claude via API)
        // This is the "brain" part that lives partly in the cloud.
        throw new Error('Intelligence connection not implemented yet');
    }

    private validateResponse(response: string): ParsedResume {
        try {
            const data = JSON.parse(response);

            // Strict constraint: Do not enrich or infer beyond prompt output.
            // Basic schema validation would go here.

            return data as ParsedResume;
        } catch (e) {
            throw new Error('Failed to parse intelligence response into valid JSON');
        }
    }
}
