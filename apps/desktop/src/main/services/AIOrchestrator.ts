import { ipcMain, clipboard, dialog, app, BrowserWindow, shell } from 'electron';
import OpenAI from 'openai';
import { ConfigService } from './ConfigService.js';
import { CVAnalyzer, type CVProfile } from './CVAnalyzer.js';
import { NaukriScraper, type Job } from './NaukriScraper.js';
import { JobMatcher, type JobMatch } from './JobMatcher.js';
import { EmailMonitor } from './EmailMonitor.js';
import { vaultService } from './VaultService.js';
import fs from 'fs';
import path from 'path';

let currentCVProfile: CVProfile | null = null;
let activeWindow: BrowserWindow | null = null;
let handlersSetup = false;
let naukriScraper: NaukriScraper | null = null;
let cvAnalyzer: CVAnalyzer | null = null;

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || ''
});

// Path to store CV profile
const CV_PROFILE_PATH = path.join(app.getPath('userData'), 'cv-profile.json');

// Load CV profile on startup
function loadSavedCVProfile(): CVProfile | null {
    try {
        if (fs.existsSync(CV_PROFILE_PATH)) {
            const data = fs.readFileSync(CV_PROFILE_PATH, 'utf-8');
            const profile = JSON.parse(data) as CVProfile;
            console.log('📂 Loaded saved CV profile');
            return profile;
        }
    } catch (error) {
        console.error('Error loading saved CV profile:', error);
    }
    return null;
}

// Save CV profile to disk
function saveCVProfile(profile: CVProfile): void {
    try {
        fs.writeFileSync(CV_PROFILE_PATH, JSON.stringify(profile, null, 2));
        console.log('💾 CV profile saved to disk');
    } catch (error) {
        console.error('Error saving CV profile:', error);
    }
}

export class AIOrchestrator {
    private vaultInterval: NodeJS.Timeout | null = null;

    constructor(mainWindow: BrowserWindow) {
        activeWindow = mainWindow;
    }

    updateWindow(mainWindow: BrowserWindow) {
        activeWindow = mainWindow;
    }

    setupHandlers() {
        if (handlersSetup) {
            console.log('AI Orchestrator handlers already setup, skipping...');
            return;
        }

        // Load saved CV profile on startup
        currentCVProfile = loadSavedCVProfile();

        // Config Handlers for Automation
        ipcMain.handle('config:get-automation', () => ConfigService.getAutomation());
        ipcMain.handle('config:set-automation', (_event, enabled) => ConfigService.setAutomation(enabled));
        ipcMain.handle('config:set-email-automation', (_event, enabled) => ConfigService.setEmailAutomation(enabled));

        // Email Test
        ipcMain.handle('email:test-connection', async (_event, id) => {
            const creds = vaultService.getCredentials();
            const cred = creds.find(c => c.id === id);

            if (!cred) return { success: false, message: 'Credential not found' };
            return await EmailMonitor.verifyConnection({
                user: cred.username,
                pass: cred.password
            });
        });

        // Email Check Now (Manual Trigger)
        ipcMain.handle('email:check-now', async () => {
            console.log('📧 Manual Email Check Initiated...');
            const allCreds = vaultService.getCredentials();
            const emailCreds = allCreds.filter(c => c.isActive && ['email', 'Gmail', 'Outlook'].includes(c.portal));

            if (emailCreds.length === 0) {
                return { success: false, message: 'No active Email Credentials found. Add one in Vault.', interviews: [] };
            }

            // Check all email accounts
            let allInterviews: any[] = [];
            for (const cred of emailCreds) {
                const interviews = await EmailMonitor.checkForInterviews({
                    user: cred.username,
                    pass: cred.password
                });
                allInterviews = [...allInterviews, ...interviews];
            }

            return { success: true, message: `Found ${allInterviews.length} interviews`, interviews: allInterviews };
        });

        // AI Draft Reply
        ipcMain.handle('ai:generate-reply', async (_event, { emailBody, subject, recruiterName, cvProfile }) => {
            console.log('🤖 Generating AI reply for interview...');
            try {
                const completion = await openai.chat.completions.create({
                    model: 'gpt-4-turbo',
                    messages: [
                        {
                            role: 'system',
                            content: 'You are an expert career consultant helping a user reply to an interview invitation. Write a professional, enthusiastic, and concise email acknowledging the invitation and confirming availability. If specific dates are requested in the original email, address them. Use the user CV profile to add a touch of relevance if appropriate.'
                        },
                        {
                            role: 'user',
                            content: `Recruiter: ${recruiterName} \nSubject: ${subject} \nEmail Content: ${emailBody} \n\nUser CV Profile: ${JSON.stringify(cvProfile)} `
                        }
                    ]
                });
                return completion.choices[0]?.message?.content || 'Failed to generate draft.';
            } catch (err: any) {
                console.error('AI generation failed:', err);
                return 'Error generating draft: ' + err.message;
            }
        });

        // Send Email Reply
        ipcMain.handle('email:send-reply', async (_event, { to, subject, body }) => {
            const allCreds = vaultService.getCredentials();
            const emailCreds = allCreds.filter(c => c.isActive && ['email', 'Gmail', 'Outlook'].includes(c.portal));

            if (emailCreds.length === 0) return { success: false, message: 'No active email account' };

            const cred = emailCreds[0];
            if (!cred) return { success: false, message: 'Active credential not found' };

            const success = await EmailMonitor.sendEmail({
                user: cred.username,
                pass: cred.password
            }, to, subject, body);

            return { success };
        });

        // CV Upload and Analysis
        ipcMain.handle('cv:upload', async (event) => {
            console.log('📤 CV Upload requested');

            try {
                const result = await dialog.showOpenDialog({
                    properties: ['openFile'],
                    filters: [
                        { name: 'Documents', extensions: ['pdf', 'doc', 'docx', 'txt'] }
                    ]
                });

                if (result.canceled || result.filePaths.length === 0) {
                    return { status: 'cancelled' };
                }

                const filePath = result.filePaths[0];
                if (!filePath) {
                    return { status: 'cancelled' };
                }

                console.log('📄 Selected file:', filePath);

                // Create new analyzer instance
                cvAnalyzer = new CVAnalyzer();
                await cvAnalyzer.loadCV(filePath);

                // Analyze with AI
                console.log('🤖 Starting AI analysis...');
                const profile = await cvAnalyzer.analyzeWithAI();

                // Ensure profile has proper structure
                const normalizedProfile: CVProfile = {
                    primary_roles: Array.isArray(profile.primary_roles) ? profile.primary_roles : [],
                    core_skills: {
                        technical: Array.isArray(profile.core_skills?.technical) ? profile.core_skills.technical : [],
                        functional: Array.isArray(profile.core_skills?.functional) ? profile.core_skills.functional : []
                    },
                    years_of_experience: profile.years_of_experience || { total: 0 },
                    industry_domain: profile.industry_domain || 'Unknown',
                    seniority_level: profile.seniority_level || 'mid',
                    uncertainties: Array.isArray(profile.uncertainties) ? profile.uncertainties : []
                };

                currentCVProfile = normalizedProfile;

                // Save to disk for persistence
                saveCVProfile(normalizedProfile);

                console.log('✅ Profile normalized and saved:', {
                    roles: normalizedProfile.primary_roles.length,
                    technical_skills: normalizedProfile.core_skills.technical.length,
                    functional_skills: normalizedProfile.core_skills.functional.length,
                    experience: normalizedProfile.years_of_experience.total,
                    seniority: normalizedProfile.seniority_level
                });

                return {
                    status: 'success',
                    profile: normalizedProfile,
                    message: 'CV analyzed successfully'
                };
            } catch (error) {
                console.error('❌ CV upload error:', error);
                return {
                    status: 'error',
                    message: (error as Error).message,
                    profile: null
                };
            }
        });

        // Get current CV profile
        ipcMain.handle('cv:get-profile', async () => {
            console.log('📋 Getting CV profile:', currentCVProfile ? 'Found' : 'Not found');
            return currentCVProfile;
        });

        // Initialize job scraper (login)
        ipcMain.handle('jobs:init-scraper', async (event, portal: string) => {
            console.log(`🚀 Initializing ${portal} scraper...`);

            try {
                if (portal === 'naukri') {
                    naukriScraper = new NaukriScraper();
                    await naukriScraper.initialize();
                    const loginSuccess = await naukriScraper.login();

                    return {
                        status: loginSuccess ? 'success' : 'error',
                        message: loginSuccess ? 'Logged in successfully!' : 'Login failed. Please check credentials.'
                    };
                }

                return { status: 'error', message: 'Unsupported portal' };
            } catch (error) {
                console.error('Scraper init error:', error);
                return {
                    status: 'error',
                    message: `Failed to initialize: ${(error as Error).message} `
                };
            }
        });

        // Search and match jobs
        ipcMain.handle('jobs:search-and-match', async (event, params: { keywords?: string[], location?: string }) => {
            console.log('🔍 Searching and matching jobs with AI...');

            try {
                if (!currentCVProfile) {
                    return {
                        status: 'error',
                        message: 'Please upload your CV first'
                    };
                }

                if (!naukriScraper) {
                    return {
                        status: 'error',
                        message: 'Please initialize the job portal first'
                    };
                }

                // Use CV skills as keywords if not provided
                let keywords = params.keywords;
                if (!keywords || keywords.length === 0) {
                    const tech = currentCVProfile.core_skills.technical || [];
                    const func = currentCVProfile.core_skills.functional || [];
                    // Combine top 3 technical and top 2 functional skills
                    keywords = [...tech.slice(0, 3), ...func.slice(0, 2)];
                }
                const location = params.location || '';
                const experienceYears = currentCVProfile.years_of_experience['total'] || 0;

                // Enhance keywords with seniority based on experience
                // Prepend the HIGHEST seniority title so it is used in the URL (first 3 keywords)
                if (experienceYears >= 15) keywords.unshift('Director', 'Head');
                else if (experienceYears >= 12) keywords.unshift('Architect');
                else if (experienceYears >= 8) keywords.unshift('Lead');
                else if (experienceYears >= 5) keywords.unshift('Senior');

                console.log('🔍 Search params:', { keywords, location, experienceYears });

                // Search jobs (Bias towards aspirational roles by adding +2 years to search filter)
                const targetExperience = experienceYears > 3 ? experienceYears + 2 : experienceYears;
                const jobs = await naukriScraper.searchJobs(keywords, location, targetExperience);

                if (jobs.length === 0) {
                    return {
                        status: 'success',
                        matches: [],
                        message: 'No jobs found matching your criteria'
                    };
                }

                console.log(`📊 Found ${jobs.length} jobs, now matching with AI...`);

                // Match jobs with CV using AI
                const matcher = new JobMatcher(currentCVProfile);
                const matches = await matcher.matchJobs(jobs, true); // true = use AI

                // Get top recommendations
                const recommendations = matches.slice(0, 20);

                console.log(`✅ Matched ${recommendations.length} jobs`);

                return {
                    status: 'success',
                    matches: recommendations,
                    totalFound: jobs.length,
                    message: `Found ${recommendations.length} matching jobs`
                };
            } catch (error) {
                console.error('❌ Job search error:', error);
                return {
                    status: 'error',
                    message: `Search failed: ${(error as Error).message} `
                };
            }
        });

        // Apply to a specific job
        ipcMain.handle('jobs:apply', async (event, url: string) => {
            console.log(`🚀 Requesting application for: ${url} `);
            if (!naukriScraper) {
                return { success: false, message: 'Scraper not initialized' };
            }
            try {
                const result = await naukriScraper.applyJob(url);
                return result;
            } catch (error) {
                console.error('❌ Apply Error:', error);
                return { success: false, message: (error as Error).message };
            }
        });

        // Close scraper
        ipcMain.handle('jobs:close-scraper', async () => {
            if (naukriScraper) {
                await naukriScraper.close();
                naukriScraper = null;
                return { status: 'success' };
            }
            return { status: 'error', message: 'No active scraper' };
        });

        // Clear saved CV profile
        ipcMain.handle('cv:clear', async () => {
            try {
                if (fs.existsSync(CV_PROFILE_PATH)) {
                    fs.unlinkSync(CV_PROFILE_PATH);
                }
                currentCVProfile = null;
                console.log('🗑️ CV profile cleared');
                return { status: 'success' };
            } catch (error) {
                console.error('Error clearing CV profile:', error);
                return { status: 'error', message: (error as Error).message };
            }
        });

        // AI Job Analysis Entry Point (legacy - keeping for compatibility)
        ipcMain.handle('ai:analyze-job', async (event, context) => {
            console.log('AI Orchestration: Starting Job Analysis Loop');

            // This is a placeholder for future AI-powered job analysis
            return {
                status: 'success',
                message: 'Job analysis complete'
            };
        });

        handlersSetup = true;
        console.log('✅ AI Orchestrator handlers setup complete');
        if (currentCVProfile) {
            console.log('📂 Loaded existing CV profile with', currentCVProfile.core_skills.technical.length, 'technical skills');
            // Check Daily Routine after stabilization
            setTimeout(() => this.checkDailyRoutine(), 5000);
        }
    }

    async checkDailyRoutine() {
        console.log('⏰ Checking Daily Automation Routine...');
        // Reload CV/Config to be fresh
        currentCVProfile = loadSavedCVProfile();
        const automation = ConfigService.getAutomation();

        if (!automation?.enabled) {
            console.log('ℹ️ Daily automation is disabled');
            return;
        }

        const today = new Date().toISOString().split('T')[0] || '';
        if (automation.lastRun === today) {
            console.log('✅ Daily automation already ran today');
            return;
        }

        console.log('🚀 Starting Daily Job Application Routine...');

        try {
            if (!currentCVProfile) {
                console.error('❌ Automation stopped: No CV Profile found');
                return;
            }

            // Reuse existing scraper if available, or create new
            if (!naukriScraper) naukriScraper = new NaukriScraper();
            await naukriScraper.initialize();

            // Login (Session Reuse)
            const loginSuccess = await naukriScraper.login();
            if (!loginSuccess) {
                console.error('❌ Automation stopped: Login failed');
                return;
            }

            // Prepare Keywords (Same logic as manual search)
            const tech = currentCVProfile.core_skills.technical || [];
            const func = currentCVProfile.core_skills.functional || [];
            const keywords = [...tech.slice(0, 3), ...func.slice(0, 2)];

            const experienceYears = currentCVProfile.years_of_experience['total'] || 0;
            // Seniority Logic
            if (experienceYears >= 15) keywords.unshift('Director', 'Head');
            else if (experienceYears >= 12) keywords.unshift('Architect');
            else if (experienceYears >= 8) keywords.unshift('Lead');
            else if (experienceYears >= 5) keywords.unshift('Senior');

            const location = ''; // Remote/All
            const targetExperience = experienceYears > 3 ? experienceYears + 2 : experienceYears;

            console.log('🔍 Auto-Searching jobs for:', keywords);
            const jobs = await naukriScraper.searchJobs(keywords, location, targetExperience);

            if (jobs.length === 0) {
                console.log('⚠️ No jobs found during automation');
                ConfigService.setLastRun(today); // Mark run to avoid loop
                return;
            }

            // Match
            const matcher = new JobMatcher(currentCVProfile);
            const matches = await matcher.matchJobs(jobs, true);
            const bestMatches = matches.slice(0, 10);

            console.log(`🤖 Daily Routine: Found ${bestMatches.length} matches.Requesting user consent...`);

            if (activeWindow) {
                activeWindow.webContents.send('daily-matches', bestMatches);
                console.log('📨 Sent matches to UI for user review');

                // Email Check Logic - Needs User Consent
                const automationConfig = ConfigService.getAutomation();

                if (automationConfig?.emailEnabled) {
                    console.log('📧 Checking for Interviews in Email...');
                    const emailCreds = vaultService.getActiveCredentials('email') || vaultService.getActiveCredentials('Gmail') || vaultService.getActiveCredentials('Outlook');

                    if (emailCreds && emailCreds.length > 0) {
                        const cred = emailCreds[0];
                        if (cred) {
                            console.log(`📧 Using credential: ${cred.username} `);
                            const interviews = await EmailMonitor.checkForInterviews({
                                user: cred.username,
                                pass: cred.password
                            });

                            if (interviews.length > 0) {
                                if (activeWindow) {
                                    activeWindow.webContents.send('daily-interviews', interviews);
                                    console.log(`📨 Sent ${interviews.length} interview leads to UI`);
                                }
                            }
                        }
                    } else {
                        console.log('⚠️ No Email credentials found in Vault. Add credential (Gmail/Outlook) to enable Interview tracking.');
                    }
                } else {
                    console.log('📧 Email monitoring is disabled. Enable it in settings to track interviews.');
                }
            }

            ConfigService.setLastRun(today);

        } catch (error) {
            console.error('❌ Daily routine error:', error);
        }
    }
};
