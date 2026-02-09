export { };

declare global {
    interface Window {
        electronAPI?: {
            openJobWindow: (url: string) => void;
            getAuthToken: () => Promise<string | null>;
            openLoginBrowser: () => void;
            onAuthSuccess: (callback: (data: any) => void) => void;
            logout: () => void;
            getSystemInfo: () => Promise<any>;
            getAuthStatus: () => Promise<boolean>;
            // CV Management
            uploadCV: () => Promise<any>;
            getCVProfile: () => Promise<any>;
            clearCV: () => Promise<any>;
            // Job Scraping & Matching
            initJobScraper: (portal: string) => Promise<any>;
            searchAndMatchJobs: (params: { keywords?: string[]; location?: string }) => Promise<any>;
            applyToJob: (url: string) => Promise<any>;
            closeJobScraper: () => Promise<any>;
            // Vault methods
            getVaultCredentials: () => Promise<any[]>;
            saveVaultCredential: (credential: any) => Promise<void>;
            deleteVaultCredential: (id: string) => Promise<void>;
            toggleVaultCredential: (id: string) => Promise<void>;
            // Configuration
            getAutomationConfig: () => Promise<{ enabled: boolean; lastRun: string | null; emailEnabled?: boolean } | null>;
            setAutomationConfig: (enabled: boolean) => Promise<void>;
            setEmailAutomationConfig: (enabled: boolean) => Promise<void>;
            testEmailConnection: (id: string) => Promise<{ success: boolean; message: string }>;
            checkEmailsNow: () => Promise<{ success: boolean; message: string, interviews: any[] }>;
            generateReply: (data: { emailBody: string; subject: string; recruiterName: string; cvProfile: any }) => Promise<string>;
            sendEmailReply: (data: { to: string; subject: string; body: string }) => Promise<{ success: boolean; message?: string }>;
            // Events
            onDailyMatches: (callback: (jobs: any[]) => void) => void;
            onDailyInterviews: (callback: (interviews: any[]) => void) => void;
        };
    }
}
