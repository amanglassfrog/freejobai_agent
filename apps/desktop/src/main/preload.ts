import { contextBridge, ipcRenderer } from 'electron';

console.log('🚀 Preload script is loading...');

try {
    contextBridge.exposeInMainWorld('electronAPI', {
        // System Info
        getSystemInfo: () => ipcRenderer.invoke('get-system-info'),

        // Auth & Deep Linking
        onAuthSuccess: (callback: (data: any) => void) =>
            ipcRenderer.on('auth-success', (_event, args) => callback(args)),
        getAuthStatus: () => ipcRenderer.invoke('get-auth-status'),
        getAuthToken: () => ipcRenderer.invoke('get-auth-token'),
        openLoginBrowser: () => ipcRenderer.send('open-login-browser'),
        logout: () => ipcRenderer.send('logout'),

        // AI Orchestration
        analyzeJob: (context: any) => ipcRenderer.invoke('ai:analyze-job', context),

        // CV Management
        uploadCV: () => ipcRenderer.invoke('cv:upload'),
        getCVProfile: () => ipcRenderer.invoke('cv:get-profile'),
        clearCV: () => ipcRenderer.invoke('cv:clear'),

        // Job Scraping & Matching
        initJobScraper: (portal: string) => ipcRenderer.invoke('jobs:init-scraper', portal),
        searchAndMatchJobs: (params: { keywords?: string[]; location?: string }) =>
            ipcRenderer.invoke('jobs:search-and-match', params),
        applyToJob: (url: string) => ipcRenderer.invoke('jobs:apply', url),
        closeJobScraper: () => ipcRenderer.invoke('jobs:close-scraper'),

        // Permissions
        requestPermission: (permission: string) => ipcRenderer.invoke('request-permission', permission),

        // OS Integration
        readClipboard: () => ipcRenderer.invoke('os:read-clipboard'),
        openJobWindow: (url: string) => ipcRenderer.invoke('open-job-window', url),

        // Vault - Credential Management
        getVaultCredentials: () => ipcRenderer.invoke('vault:get-credentials'),
        saveVaultCredential: (credential: any) => ipcRenderer.invoke('vault:save-credential', credential),
        deleteVaultCredential: (id: string) => ipcRenderer.invoke('vault:delete-credential', id),
        toggleVaultCredential: (id: string) => ipcRenderer.invoke('vault:toggle-credential', id),

        // Configuration
        getAutomationConfig: () => ipcRenderer.invoke('config:get-automation'),
        setAutomationConfig: (enabled: boolean) => ipcRenderer.invoke('config:set-automation', enabled),
        setEmailAutomationConfig: (enabled: boolean) => ipcRenderer.invoke('config:set-email-automation', enabled),
        testEmailConnection: (id: string) => ipcRenderer.invoke('email:test-connection', id),
        checkEmailsNow: () => ipcRenderer.invoke('email:check-now'),
        generateReply: (data: any) => ipcRenderer.invoke('ai:generate-reply', data),
        sendEmailReply: (data: any) => ipcRenderer.invoke('email:send-reply', data),

        // Events
        onDailyMatches: (callback: (jobs: any[]) => void) =>
            ipcRenderer.on('daily-matches', (_event, jobs) => callback(jobs)),

        onDailyInterviews: (callback: (interviews: any[]) => void) =>
            ipcRenderer.on('daily-interviews', (_event, interviews) => callback(interviews)),
    });

    console.log('✅ electronAPI exposed to window object');
    console.log('✅ Available methods:', Object.keys((window as any).electronAPI || {}));
} catch (error) {
    console.error('❌ Error in preload script:', error);
}

