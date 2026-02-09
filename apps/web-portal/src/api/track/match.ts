import { NextApiRequest, NextApiResponse } from 'next';

/**
 * Endpoint: POST /api/track/match
 * 
 * Persists a job match result for a specific user.
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') return res.status(405).end();

    const { userId, jobId, jobUrl, matchResult } = req.body;

    if (!userId || !jobId || !matchResult) {
        return res.status(400).json({ error: 'Missing required data' });
    }

    try {
        // 1. Store in applications/history table (associated with user_id)
        // 2. Log as Behavioral Signal (Layer 3) - % users who trust match score

        // Mocking database save
        console.log(`Persisting match for user ${userId} on job ${jobId}`);

        return res.status(200).json({
            success: true,
            message: 'Match result persisted'
        });
    } catch (error) {
        console.error('Persistence error:', error);
        return res.status(500).json({ error: 'Failed to persist match result' });
    }
}
