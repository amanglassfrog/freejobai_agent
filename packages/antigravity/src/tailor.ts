import { RESUME_TAILORING_PROMPT } from './prompts';
import { ParsedResume } from './parser';

export interface TailoringResult {
    tailored_text: string;
    changes: string[];
    confidence_note: string;
    is_already_aligned: boolean;
}

export class ResumeTailor {
    /**
     * Generates a tailored version of the user's resume for a specific job.
     * @param originalText The raw text of the original resume
     * @param profile The structured user profile
     * @param jobDescription The job description text
     */
    async tailor(
        originalText: string,
        profile: ParsedResume,
        jobDescription: string
    ): Promise<TailoringResult> {
        // 1. Prepare prompt
        const prompt = RESUME_TAILORING_PROMPT;
        const input = `
Original Resume Text:
\${originalText}

User Profile (Structured):
\${JSON.stringify(profile, null, 2)}

Job Description:
\${jobDescription}
    `;

        // 2. Call Intelligence
        const response = await this.callIntelligence(prompt, input);

        // 3. Validation
        return this.validateResponse(response);
    }

    private async callIntelligence(prompt: string, input: string): Promise<string> {
        // TODO: Connect to backend LLM service
        throw new Error('Intelligence connection not implemented yet');
    }

    private validateResponse(response: string): TailoringResult {
        try {
            const data = JSON.parse(response);

            // Strict constraint: Ensure no new skills were added by checking keys if necessary.
            // For MVP, we trust the prompt constraints but validate JSON presence.

            return data as TailoringResult;
        } catch (e) {
            throw new Error('Failed to parse tailoring result into valid JSON');
        }
    }
}
