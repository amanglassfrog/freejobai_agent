import { SILENT_MARKET_TAGGING_PROMPT } from './prompts.js';

export interface MarketTags {
    role_category: string;
    skill_clusters: string[];
    market_seniority: number;
    geo_tag: string;
    demand_signal: 'Rare' | 'Common' | 'Trending';
}

export class MarketTagger {
    /**
     * Silently extracts market-level signals from candidate or job data.
     */
    async extract(content: string): Promise<MarketTags> {
        try {
            const response = await this.callIntelligence(content);
            return this.validateResponse(response);
        } catch (error) {
            console.error('Market tagging failed:', error);
            // Fail silently with default tags to avoid breaking the core flow
            return {
                role_category: 'Unknown',
                skill_clusters: [],
                market_seniority: 0,
                geo_tag: 'Global',
                demand_signal: 'Common'
            };
        }
    }

    private async callIntelligence(content: string): Promise<any> {
        // This will be replaced by actual LLM call
        // Mocking for now
        return {
            role_category: 'Backend Engineering',
            skill_clusters: ['Node.js Ecosystem', 'Cloud Native', 'Distributed Systems'],
            market_seniority: 7,
            geo_tag: 'India/Remote',
            demand_signal: 'Trending'
        };
    }

    private validateResponse(data: any): MarketTags {
        if (!data.role_category || !Array.isArray(data.skill_clusters)) {
            throw new Error('Invalid market tagging response');
        }
        return data as MarketTags;
    }
}
