import React, { useState } from 'react';

export const JobSearch: React.FC = () => {
    const [cvProfile, setCvProfile] = useState<any>(null);
    const [isScraperReady, setIsScraperReady] = useState(false);
    const [jobMatches, setJobMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [searchParams, setSearchParams] = useState({ keywords: '', location: '' });
    const [selectedJobIds, setSelectedJobIds] = useState<string[]>([]);
    const [applying, setApplying] = useState(false);
    const [automation, setAutomation] = useState<{ enabled: boolean; lastRun: string | null; emailEnabled?: boolean }>({ enabled: false, lastRun: null, emailEnabled: false });
    const [interviews, setInterviews] = useState<any[]>([]);
    const [checkingEmails, setCheckingEmails] = useState(false);
    const [selectedInterview, setSelectedInterview] = useState<any | null>(null);
    const [draftText, setDraftText] = useState('');
    const [isDrafting, setIsDrafting] = useState(false);
    const [isSending, setIsSending] = useState(false);

    // Load saved config and profile
    React.useEffect(() => {
        const loadConfig = async () => {
            const config = await window.electronAPI?.getAutomationConfig();
            if (config) setAutomation(config);
        };
        loadConfig();
    }, []);
    // Load saved CV profile on mount
    React.useEffect(() => {
        const loadSavedProfile = async () => {
            try {
                const profile = await window.electronAPI?.getCVProfile();
                if (profile) {
                    setCvProfile(profile);
                    const tech = profile.core_skills.technical || [];
                    const func = profile.core_skills.functional || [];
                    const suggestedKeywords = [...tech.slice(0, 3), ...func.slice(0, 2)].join(', ');
                    setSearchParams({ keywords: suggestedKeywords, location: '' });
                    setMessage('📂 Loaded your saved CV profile');
                }
            } catch (error) {
                console.error('Error loading saved profile:', error);
            }
        };
        loadSavedProfile();

        // Listen for Daily Matches from Backend
        window.electronAPI?.onDailyMatches?.((matches: any[]) => {
            console.log('🌞 Daily Matches Received:', matches);
            setJobMatches(matches);
            // Auto-select all for convenience, user can deselect
            setSelectedJobIds(matches.map(m => m.job.id));
            setMessage(`🌞 Daily Search Complete! Found ${matches.length} jobs. Please review.`);
            // Optional: Notify user
            new Notification('Daily Job Search', { body: `Found ${matches.length} matches for you!` });
        });

        window.electronAPI?.onDailyInterviews?.((data: any[]) => {
            console.log('📧 Daily Interviews:', data);
            setInterviews(data);
            setMessage(`📧 Found ${data.length} interview invitations!`);
            new Notification('Interview Alert', { body: `You have ${data.length} new interview invites!` });
        });
    }, []);

    const handleUploadCV = async () => {
        setLoading(true);
        setMessage('📄 Uploading and analyzing CV...');

        try {
            const result = await window.electronAPI?.uploadCV();

            if (result?.status === 'success') {
                setCvProfile(result.profile);

                const tech = result.profile.core_skills.technical || [];
                const func = result.profile.core_skills.functional || [];
                const suggestedKeywords = [...tech.slice(0, 3), ...func.slice(0, 2)].join(', ');
                setSearchParams({ ...searchParams, keywords: suggestedKeywords });

                const skillCount = result.profile.core_skills.technical.length;
                const roleCount = result.profile.primary_roles.length;

                setMessage(`✅ CV analyzed! Found ${skillCount} technical skills, ${roleCount} roles. Auto-filled search keywords.`);

                // Suggest next step after a delay
                setTimeout(() => {
                    setMessage('💡 Next: Login to Naukri.com to start searching for jobs');
                }, 3000);
            } else if (result?.status === 'cancelled') {
                setMessage('Upload cancelled');
            } else {
                setMessage('❌ ' + (result?.message || 'Failed to upload CV'));
            }
        } catch (error) {
            setMessage('❌ Error: ' + (error as Error).message);
        } finally {
            setLoading(false);
        }
    };

    const handleInitScraper = async () => {
        setLoading(true);
        setMessage('🔐 Logging into Naukri.com...');

        try {
            const result = await window.electronAPI?.initJobScraper('naukri');

            if (result?.status === 'success') {
                setIsScraperReady(true);
                setMessage('✅ Logged in successfully! Ready to search for jobs.');

                // Auto-trigger search if CV is already uploaded
                if (cvProfile) {
                    setTimeout(() => {
                        setMessage('🚀 Starting automatic job search based on your CV...');
                        setTimeout(() => handleSearchJobs(true), 1500);
                    }, 2000);
                }
            } else {
                setMessage('❌ ' + (result?.message || 'Login failed'));
            }
        } catch (error) {
            setMessage('❌ Error: ' + (error as Error).message);
        } finally {
            setLoading(false);
        }
    };


    const handleSearchJobs = async (force = false) => {
        if (!cvProfile) {
            setMessage('❌ Please upload your CV first');
            return;
        }

        if (!isScraperReady && !force) {
            setMessage('❌ Please login to job portal first');
            return;
        }

        setLoading(true);
        setMessage('🔍 Searching and matching jobs based on your profile...');

        try {
            const keywords = searchParams.keywords ? searchParams.keywords.split(',').map(k => k.trim()) : undefined;
            const location = searchParams.location || undefined;

            const params: { keywords?: string[]; location?: string } = {};
            if (keywords) params.keywords = keywords;
            if (location) params.location = location;

            const result = await window.electronAPI?.searchAndMatchJobs(params);

            if (result?.status === 'success') {
                const matches = result.matches || [];
                setJobMatches(matches);
                // Auto-select all jobs by default (user request)
                setSelectedJobIds(matches.map((m: any) => m.job.id));
                setMessage(`✅ ${result.message} - Auto-selected ${matches.length} jobs for application`);
            } else {
                setMessage('❌ ' + (result?.message || 'Search failed'));
            }
        } catch (error) {
            setMessage('❌ Error: ' + (error as Error).message);
        } finally {
            setLoading(false);
        }
    };

    const toggleJobSelection = (jobId: string) => {
        setSelectedJobIds(prev =>
            prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]
        );
    };

    const handleApplySelected = async () => {
        if (selectedJobIds.length === 0) return;
        setApplying(true);
        setMessage(`🚀 Applying to ${selectedJobIds.length} jobs...`);

        try {
            const jobsToApply = jobMatches
                .filter(m => selectedJobIds.includes(m.job.id))
                .map(m => m.job.url);

            // Assume backend IPC handles the iteration or bulk applying
            // For now, we iterate here if IPC not updated yet, but we planned to update IPC.
            // Let's assume IPC is ready for bulk or we loop here.
            // Since backend apply-job is single URL, let's loop here for safety/simplicity and progress update.

            let successCount = 0;
            let failCount = 0;

            for (const url of jobsToApply) {
                // We need a single apply endpoint
                // Wait, we haven't exposed 'applyJob' in electronAPI yet.
                // We will need to use window.electronAPI.applyToJob(url)
                // But better to loop in backend? No, loop in frontend gives better progress bar potential.

                // Fallback: If applyToJobs (bulk) doesn't exist, use loop.
                // Ideally we defined 'applyToJobs' in previous thought.

                const res = await window.electronAPI?.applyToJob(url);
                if (res?.success) successCount++;
                else failCount++;

                setMessage(`⏳ Applied: ${successCount} | Failed: ${failCount} | Remaining: ${jobsToApply.length - successCount - failCount}`);
            }

            setMessage(`✅ Bulk Apply Complete! Success: ${successCount}, Failed: ${failCount}`);
            // Clear selection? Or keep to show what was applied?
            // Maybe clear to avoid re-applying.
            setSelectedJobIds([]);

        } catch (error) {
            setMessage('❌ Error applying: ' + (error as Error).message);
        } finally {
            setApplying(false);
        }
    };

    const handleDraftReply = async () => {
        if (!selectedInterview) return;
        setIsDrafting(true);
        setMessage('🤖 AI is drafting your response...');
        try {
            if (!window.electronAPI) throw new Error('Electron API not available');
            const draft = await window.electronAPI.generateReply({
                emailBody: selectedInterview.body || '',
                subject: selectedInterview.subject,
                recruiterName: selectedInterview.from,
                cvProfile: cvProfile
            });
            setDraftText(draft);
            setMessage('✅ AI Draft Ready');
        } catch (err: any) {
            setMessage(`❌ Draft failed: ${err.message}`);
        } finally {
            setIsDrafting(false);
        }
    };

    const handleSendReply = async () => {
        if (!selectedInterview || !draftText) return;
        setIsSending(true);
        setMessage('📧 Sending your reply...');
        try {
            if (!window.electronAPI) throw new Error('Electron API not available');
            const result = await window.electronAPI.sendEmailReply({
                to: selectedInterview.from,
                subject: selectedInterview.subject,
                body: draftText
            });
            if (result.success) {
                setMessage('✅ Reply sent successfully!');
                setSelectedInterview(null);
                setInterviews(interviews.filter(i => i.id !== selectedInterview.id));
            } else {
                setMessage(`❌ Failed to send: ${result.message}`);
            }
        } catch (err: any) {
            setMessage(`❌ Error: ${err.message}`);
        } finally {
            setIsSending(false);
        }
    };

    const handleCloseScraper = async () => {
        await window.electronAPI?.closeJobScraper();
        setIsScraperReady(false);
        setMessage('Logged out from job portal');
    };

    const handleClearCV = async () => {
        if (confirm('Are you sure you want to clear your CV? You will need to upload it again.')) {
            await window.electronAPI?.clearCV();
            setCvProfile(null);
            setSearchParams({ keywords: '', location: '' });
            setJobMatches([]);
            setMessage('🗑️ CV cleared');
        }
    };

    return (
        <div className="h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => window.location.hash = ''}
                        className="text-gray-600 hover:text-gray-900 transition"
                    >
                        ← Back
                    </button>
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">FJ</div>
                        <span className="font-semibold text-lg tracking-tight">FreeJob<span className="text-blue-600">AI</span></span>
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <button
                        onClick={() => window.location.hash = 'vault'}
                        className="text-sm px-3 py-1.5 rounded-lg hover:bg-gray-100 transition flex items-center space-x-1"
                    >
                        <span>🔐</span>
                        <span>Vault</span>
                    </button>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">● Online</span>
                </div>
            </header>

            {/* Subheader */}
            {/* Header */}
            <div className="bg-white border-b border-gray-100 px-6 py-3 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">🎯 AI Job Search & Matching</h1>
                    <p className="text-sm text-gray-500 mt-1">Upload your CV, login to job portals, and find matching opportunities</p>
                </div>
                <div className="flex items-center space-x-4">
                    {/* Email Toggle */}
                    <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-medium text-gray-700">Track Interviews</span>
                        </div>
                        <button
                            onClick={async () => {
                                const newState = !automation.emailEnabled;
                                setAutomation({ ...automation, emailEnabled: newState });
                                await window.electronAPI?.setEmailAutomationConfig(newState);
                                setMessage(newState ? '📧 Interview Tracking ENABLED' : 'ℹ️ Interview Tracking DISABLED');
                            }}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${automation.emailEnabled ? 'bg-indigo-600' : 'bg-gray-200'}`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${automation.emailEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                            />
                        </button>
                    </div>

                    <button
                        onClick={async () => {
                            if (checkingEmails) return;
                            setCheckingEmails(true);
                            setMessage('📧 Searching your inbox for interviews...');
                            try {
                                const result = await window.electronAPI.checkEmailsNow();
                                if (result.success) {
                                    setInterviews(result.interviews);
                                    setMessage(`✅ Scan complete. Found ${result.interviews.length} interviews.`);
                                } else {
                                    setMessage(`❌ Email Check Failed: ${result.message}`);
                                }
                            } catch (err: any) {
                                setMessage(`❌ Error: ${err.message}`);
                            } finally {
                                setCheckingEmails(false);
                            }
                        }}
                        disabled={checkingEmails}
                        className={`text-sm px-3 py-1.5 rounded-lg border transition flex items-center space-x-1 ${checkingEmails ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' : 'bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50 shadow-sm'}`}
                    >
                        {checkingEmails ? '⌛ Checking...' : '🔄 Check Emails Now'}
                    </button>

                    <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-medium text-gray-700">Daily Auto-Apply</span>
                            {automation.lastRun && <span className="text-[10px] text-gray-500">Last: {automation.lastRun}</span>}
                        </div>
                        <button
                            onClick={async () => {
                                const newState = !automation.enabled;
                                setAutomation({ ...automation, enabled: newState });
                                await window.electronAPI?.setAutomationConfig(newState);
                                setMessage(newState ? '✅ Daily Auto-Apply ENABLED' : 'ℹ️ Daily Auto-Apply DISABLED');
                            }}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${automation.enabled ? 'bg-blue-600' : 'bg-gray-200'}`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${automation.enabled ? 'translate-x-6' : 'translate-x-1'}`}
                            />
                        </button>
                    </div>

                    <div className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full border border-green-200 shadow-sm flex items-center gap-1">
                        <span>⚡ v1.2.0</span>
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        <span>AI ENGINE ACTIVE</span>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 overflow-auto p-6">
                <div className="max-w-6xl mx-auto space-y-6">
                    {/* Interview Alerts */}
                    {interviews.length > 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 shadow-sm animate-fade-in">
                            <h2 className="text-xl font-bold text-yellow-800 flex items-center mb-4">
                                <span className="text-2xl mr-2">🎉</span>
                                Detected Interview Invitations ({interviews.length})
                            </h2>
                            <div className="space-y-3">
                                {interviews.map((interview, idx) => (
                                    <div key={idx} className="bg-white p-4 rounded-md border border-yellow-100 flex justify-between items-center shadow-sm">
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{interview.subject}</h3>
                                            <p className="text-sm text-gray-600">From: {interview.from}</p>
                                            <p className="text-xs text-gray-500 mt-1">{new Date(interview.date).toLocaleString()}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    setSelectedInterview(interview);
                                                    setDraftText('');
                                                }}
                                                className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                                            >
                                                View & Draft Reply
                                            </button>
                                            <button
                                                onClick={() => setInterviews(interviews.filter(i => i.id !== interview.id))}
                                                className="px-3 py-1.5 text-sm bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition"
                                            >
                                                Ignore
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {/* Step 1: Upload CV */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center">
                            <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm">1</span>
                            Upload Your CV
                        </h2>
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={handleUploadCV}
                                    disabled={loading}
                                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                >
                                    {cvProfile ? '✓ CV Uploaded' : 'Upload CV'}
                                </button>
                                {cvProfile && (
                                    <>
                                        <button
                                            onClick={handleClearCV}
                                            disabled={loading}
                                            className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
                                        >
                                            🗑️ Clear CV
                                        </button>
                                        <div className="text-sm text-gray-600">
                                            <span className="font-medium">Experience:</span> {cvProfile.years_of_experience.total || 0} years |
                                            <span className="font-medium ml-2">Level:</span> {cvProfile.seniority_level}
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* CV Analysis Results */}
                            {cvProfile && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                                    <div>
                                        <h3 className="text-sm font-semibold text-blue-900 mb-2">📋 Detected Roles:</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {cvProfile.primary_roles.map((role: string, i: number) => (
                                                <span key={i} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full font-medium">
                                                    {role}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-blue-900 mb-2">💻 Technical Skills ({cvProfile.core_skills.technical.length}):</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {cvProfile.core_skills.technical.slice(0, 10).map((skill: string, i: number) => (
                                                <span key={i} className="px-2 py-1 bg-white text-blue-700 text-xs rounded border border-blue-200">
                                                    {skill}
                                                </span>
                                            ))}
                                            {cvProfile.core_skills.technical.length > 10 && (
                                                <span className="px-2 py-1 text-blue-600 text-xs">
                                                    +{cvProfile.core_skills.technical.length - 10} more
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {cvProfile.core_skills.functional.length > 0 && (
                                        <div>
                                            <h3 className="text-sm font-semibold text-blue-900 mb-2">🎯 Functional Skills:</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {cvProfile.core_skills.functional.map((skill: string, i: number) => (
                                                    <span key={i} className="px-2 py-1 bg-white text-blue-700 text-xs rounded border border-blue-200">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Step 2: Login to Portal */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center">
                            <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm">2</span>
                            Login to Job Portal
                        </h2>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={handleInitScraper}
                                disabled={loading || !cvProfile || isScraperReady}
                                className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                {isScraperReady ? '✓ Logged In' : 'Login to Naukri.com'}
                            </button>
                            {isScraperReady && (
                                <button
                                    onClick={handleCloseScraper}
                                    className="text-sm text-gray-600 hover:text-gray-900"
                                >
                                    Logout
                                </button>
                            )}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            Make sure you have added your Naukri.com credentials in the Vault
                        </p>
                    </div>

                    {/* Step 3: Search & Match Jobs */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center">
                            <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm">3</span>
                            Search & Match Jobs
                        </h2>
                        <div className="space-y-4">
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
                                💡 <strong>Auto-filled keywords</strong> from your CV. You can modify them or leave empty to use all your skills.
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <input
                                    type="text"
                                    placeholder="Keywords (comma-separated)"
                                    value={searchParams.keywords}
                                    onChange={(e) => setSearchParams({ ...searchParams, keywords: e.target.value })}
                                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm"
                                />
                                <input
                                    type="text"
                                    placeholder="Location (optional)"
                                    value={searchParams.location}
                                    onChange={(e) => setSearchParams({ ...searchParams, location: e.target.value })}
                                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm"
                                />
                            </div>
                            <button
                                onClick={() => handleSearchJobs()}
                                disabled={loading || !cvProfile || !isScraperReady}
                                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                            >
                                {loading ? 'Searching...' : 'Search & Match Jobs'}
                            </button>
                        </div>
                    </div>

                    {/* Status Message */}
                    {message && (
                        <div className={`p-4 rounded-lg ${message.includes('❌') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                            {message}
                        </div>
                    )}

                    {/* Job Results */}
                    {jobMatches.length > 0 && (
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-semibold">
                                    🎯 Matched Jobs ({jobMatches.length})
                                </h2>
                                {selectedJobIds.length > 0 && (
                                    <button
                                        onClick={handleApplySelected}
                                        disabled={applying}
                                        className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 text-sm font-medium disabled:opacity-50 transition"
                                    >
                                        {applying ? 'Applying...' : `Apply to ${selectedJobIds.length} Jobs`}
                                    </button>
                                )}
                            </div>
                            <div className="space-y-4">
                                {jobMatches.map((match, index) => (
                                    <div key={index} className={`border rounded-lg p-4 hover:shadow-md transition ${selectedJobIds.includes(match.job.id) ? 'border-purple-200 bg-purple-50' : 'border-gray-200'}`}>
                                        <div className="flex items-start gap-4">
                                            <div className="pt-1">
                                                <input
                                                    type="checkbox"
                                                    className="w-5 h-5 text-purple-600 rounded border-gray-300 focus:ring-purple-500 cursor-pointer"
                                                    checked={selectedJobIds.includes(match.job.id)}
                                                    onChange={() => toggleJobSelection(match.job.id)}
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <h3 className="font-semibold text-gray-900 text-lg">{match.job.title}</h3>
                                                        <p className="text-sm text-gray-600">{match.job.company} • {match.job.location}</p>
                                                        <p className="text-xs text-gray-500 mt-1">Experience: {match.job.experience}</p>
                                                    </div>
                                                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${match.matchPercentage >= 70 ? 'bg-green-100 text-green-800' :
                                                        match.matchPercentage >= 50 ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {match.matchPercentage}% Match
                                                    </div>
                                                </div>
                                                <p className="text-sm text-gray-700 mb-3">{match.explanation}</p>

                                                <div className="flex flex-wrap gap-2 mb-3">
                                                    {match.matchingSkills.slice(0, 5).map((skill: string, i: number) => (
                                                        <span key={i} className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded border border-green-100">
                                                            ✓ {skill}
                                                        </span>
                                                    ))}
                                                </div>

                                                <div className="flex justify-between items-center mt-2">
                                                    <a
                                                        href={match.job.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-sm text-blue-600 hover:underline font-medium"
                                                    >
                                                        View on Naukri →
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Email Detail & Reply Modal */}
            {selectedInterview && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">📬 Interview Details</h2>
                                <p className="text-sm text-gray-500 mt-0.5">{selectedInterview.subject}</p>
                            </div>
                            <button
                                onClick={() => setSelectedInterview(null)}
                                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-200 transition text-gray-500"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Original Email */}
                            <div className="bg-indigo-50/30 rounded-xl border border-indigo-100 p-5">
                                <div className="flex items-center gap-2 mb-3 text-indigo-700 font-semibold text-sm">
                                    <span>📧 ORIGINAL MESSAGE</span>
                                    <span className="text-indigo-300">|</span>
                                    <span className="font-normal text-indigo-600/80">From: {selectedInterview.from}</span>
                                </div>
                                <div className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed max-h-[300px] overflow-y-auto scrollbar-thin">
                                    {selectedInterview.body}
                                </div>
                            </div>

                            {/* Reply Drafting Section */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                        ✍️ Your Reply
                                        {draftText && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Ready</span>}
                                    </h3>
                                    <button
                                        onClick={handleDraftReply}
                                        disabled={isDrafting}
                                        className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition flex items-center gap-1 shadow-sm disabled:opacity-50"
                                    >
                                        {isDrafting ? '🤖 Drafting...' : '🪄 Generate AI Draft'}
                                    </button>
                                </div>

                                <div className="relative">
                                    <textarea
                                        value={draftText}
                                        onChange={(e) => setDraftText(e.target.value)}
                                        className="w-full h-64 p-5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm leading-relaxed"
                                        placeholder="AI will help you draft a reply, or you can start typing here..."
                                    />
                                    {!draftText && !isDrafting && (
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                                            <div className="text-center">
                                                <div className="text-3xl mb-2">🤖</div>
                                                <p className="text-xs font-medium">Click "Generate AI Draft" to begin</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end items-center gap-3">
                            <button
                                onClick={() => setSelectedInterview(null)}
                                className="px-5 py-2 text-sm font-medium text-gray-600 hover:text-gray-900"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSendReply}
                                disabled={!draftText || isSending}
                                className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:shadow-none flex items-center gap-2"
                            >
                                {isSending ? '📨 Sending...' : '🚀 Send Reply Now'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
