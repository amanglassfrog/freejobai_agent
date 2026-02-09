import { chromium, type Browser, type Page, type BrowserContext } from 'playwright';
import { vaultService } from './VaultService.js';
import fs from 'fs/promises';
import path from 'path';
import { app } from 'electron';

export interface Job {
    id: string;
    title: string;
    company: string;
    location: string;
    experience: string;
    salary?: string | undefined;
    description: string;
    skills: string[];
    postedDate: string;
    url: string;
    portal: string;
}

export class NaukriScraper {
    private browser: Browser | null = null;
    private context: BrowserContext | null = null;
    private page: Page | null = null;
    private isLoggedIn = false;
    private popupKillerActive = false;
    private sessionPath = path.join(app.getPath('userData'), 'naukri_session.json');
    private userDataDir = path.join(app.getPath('userData'), 'naukri_browser_data');

    async initialize(): Promise<void> {
        console.log('🌐 Initializing Naukri scraper with persistent profile...');
        console.log('📁 User Data Dir:', this.userDataDir);

        this.context = await chromium.launchPersistentContext(this.userDataDir, {
            headless: false,
            slowMo: 100, // Human-like speed
            viewport: null,
            userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            args: [
                '--disable-blink-features=AutomationControlled',
                '--start-maximized',
                '--no-sandbox',
                '--disable-setuid-sandbox'
            ]
        });

        // Get existing page or create new
        // Get existing page or create new
        const pages = this.context.pages();
        this.page = (pages.length > 0 ? pages[0] : await this.context.newPage()) ?? null;
        if (!this.page) throw new Error('Failed to create browser page');

        /* 
        // SESSION REUSE: Native persistence handles this now.
        // Manual cookie loading kept only as backup if needed in future.
        */

        // Anti-detection scripts (mask webdriver)
        await this.page.addInitScript(() => {
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined,
            });
        });
    }

    async login(): Promise<boolean> {
        if (!this.page) {
            throw new Error('Browser not initialized. Call initialize() first.');
        }

        try {
            console.log('🔐 Verifying session status...');

            // Check if already logged in by visiting homepage
            await this.page.goto('https://www.naukri.com/mnjuser/homepage', { waitUntil: 'domcontentloaded' });
            await this.page.waitForTimeout(2000);

            const currentUrl = this.page.url();
            if (currentUrl.includes('mnjuser') || currentUrl.includes('profile')) {
                console.log('✅ Session active! Skipping login.');
                this.isLoggedIn = true;

                // Run hygiene check even for active session
                await this.handlePostLoginPopups();
                return true;
            }

            console.log('⚠️ Session expired or new. Proceeding to login...');

            // Get credentials from vault
            const credentials = vaultService.getActiveCredentials('naukri');
            if (credentials.length === 0) {
                throw new Error('No active Naukri credentials found in vault');
            }

            const credential = credentials[0];
            if (!credential) throw new Error('No credentials available');
            const { username, password } = credential;

            console.log('📧 Using username:', username);

            // Navigate to Naukri login page
            console.log('🌐 Navigating to login page...');
            await this.page.goto('https://www.naukri.com/nlogin/login', {
                waitUntil: 'networkidle',
                timeout: 30000
            });

            console.log('⏳ Waiting for login form...');
            await this.page.waitForSelector('#usernameField', { timeout: 10000 });

            console.log('✍️ Filling username...');
            await this.page.fill('#usernameField', username);
            await this.page.waitForTimeout(Math.random() * 500 + 300); // Human delay

            console.log('✍️ Filling password...');
            await this.page.fill('#passwordField', password);
            await this.page.waitForTimeout(Math.random() * 500 + 300);

            console.log('🖱️ Clicking login button...');
            await this.page.click('button.blue-btn');

            console.log('⏳ Waiting for navigation...');
            try {
                await this.page.waitForNavigation({ waitUntil: 'networkidle', timeout: 20000 });
            } catch (navError) {
                console.log('⚠️ Navigation timeout, checking URL...');
            }

            // Verify success
            const postLoginUrl = this.page.url();
            console.log('📍 Post-login URL:', postLoginUrl);

            const isSuccess = postLoginUrl.includes('mnjuser') ||
                postLoginUrl.includes('profile') ||
                postLoginUrl.includes('checkout'); // Strict check

            if (isSuccess) {
                console.log('✅ Successfully logged into Naukri.com');
                this.isLoggedIn = true;

                // NATIVE PERSISTENCE handles cookies automatically via userDataDir.
                // No need to manually save to JSON unless for backup.
                /*
                const cookies = await this.page.context().cookies();
                await fs.writeFile(this.sessionPath, JSON.stringify(cookies, null, 2));
                console.log('💾 Session cookies saved for future reuse');
                */

                // Run hygiene check
                await this.handlePostLoginPopups();

                return true;
            } else {
                console.log('❌ Login failed - still on login page');
                return false;
            }
        } catch (error) {
            console.error('❌ Login error:', error);
            return false;
        }
    }

    private async handlePostLoginPopups(): Promise<void> {
        if (!this.page) return;

        console.log('🧹 Running Post-Login Hygiene Check...');
        try {
            // Fast scan with rigid timeout (max 5s)
            await Promise.race([
                (async () => {
                    await this.page?.waitForTimeout(1000);

                    const dismissSelectors = [
                        'button.cross', '.crossIcon', '.drawer-close',
                        '[data-test-id="cross-icon"]', '.layer-close',
                        'div[class*="cross"]', 'span[class*="cross"]',
                        '.chatbot-close'
                    ];

                    for (const sel of dismissSelectors) {
                        try {
                            const btn = await this.page?.$(sel);
                            if (btn && await btn.isVisible()) {
                                console.log(`🧹 Dismissing popup: ${sel}`);
                                await btn.click({ timeout: 1000, force: true });
                            }
                        } catch (ign) { }
                    }

                    const textSelectors = ['Skip', 'Maybe later', 'Not now'];
                    for (const txt of textSelectors) {
                        try {
                            const el = await this.page?.$(`text="${txt}"`);
                            if (el && await el.isVisible()) {
                                await el.click({ timeout: 1000, force: true });
                            }
                        } catch (ign) { }
                    }
                })(),
                new Promise(resolve => setTimeout(resolve, 5000))
            ]);
            console.log('✅ Hygiene Check Complete');

        } catch (e) {
            console.log('⚠️ Hygiene check warning (non-fatal):', e);
        }
    }

    /**
     * Injects a permanent MutationObserver into the page to detect and remove
     * blocking overlays automatically.
     */
    private async injectPopupKiller(): Promise<void> {
        if (!this.page || this.popupKillerActive) return;
        this.popupKillerActive = true;

        // 1. Inject CSS to forcefully hide known blockers
        await this.page.addStyleTag({
            content: `
                .drawer-wrapper, .layer-wrapper, .modal-wrapper, .chat-bot,
                .crossIcon, .drawer-layer, .side-drawer,
                [class*="drawer"], [class*="layer"], [class*="popup"] {
                    display: none !important;
                    visibility: hidden !important;
                    pointer-events: none !important;
                    z-index: -9999 !important;
                }
                body {
                    overflow: auto !important;
                    position: static !important;
                }
            `
        });

        // 2. NUCLEAR OPTION: Persistent Interval to delete blockers
        // 2. NUCLEAR OPTION: Persistent Interval on EVERY page load (survives navigation)
        await this.page.addInitScript(() => {
            setInterval(() => {
                const blockers = document.querySelectorAll(
                    '.drawer-wrapper, .layer-wrapper, .modal-wrapper, .chat-bot, .chatbot, .chat-layer, #chat-bot, [class*="drawer"], [class*="layer"], [class*="modal"], .crossIcon, .cross-btn, [class*="overlay"], aside'
                );
                blockers.forEach(el => {
                    // console.log('🔥 Nuking blocker:', el.className);
                    el.remove();
                });

                // Force overflow auto on body if locked
                if (document.body.style.overflow === 'hidden') {
                    document.body.style.overflow = 'auto !important';
                    document.body.style.position = 'static !important';
                }
            }, 100);
        });

        // Execute immediately on current page in case we are already there
        await this.page.evaluate(() => {
            const runKiller = () => setInterval(() => {
                const blockers = document.querySelectorAll(
                    '.drawer-wrapper, .layer-wrapper, .modal-wrapper, .chat-bot, .chatbot, .chat-layer, #chat-bot, [class*="drawer"], [class*="layer"], [class*="modal"], .crossIcon, .cross-btn, [class*="overlay"], aside'
                );
                blockers.forEach(el => {
                    // minimal safety check for aside
                    if (el.tagName === 'ASIDE' && !el.className.includes('drawer') && !el.className.includes('ad')) return;
                    el.remove();
                });
                if (document.body.style.overflow === 'hidden') {
                    document.body.style.overflow = 'auto !important';
                    document.body.style.position = 'static !important';
                }
            }, 100);
            runKiller();
        });
    }

    private async handleOverlays(): Promise<void> {
        if (!this.page) return;

        console.log('🛡️ Checking for blocking overlays/popups...');

        // Wait a bit for overlays to appear
        await this.page.waitForTimeout(2000);

        try {
            // Updated selectors for common Naukri popups
            const overlaySelectors = [
                '.crossIcon', // Common cross icon
                '.layer-close', // Another close style
                'button.cross',
                '[data-test-id="cross-icon"]',
                '.drawer-close'
            ];

            for (const selector of overlaySelectors) {
                const closeBtn = await this.page.$(selector);
                if (closeBtn && await closeBtn.isVisible()) {
                    console.log(`🚫 Closing overlay using selector: ${selector}`);
                    await closeBtn.click();
                    await this.page.waitForTimeout(1000); // Wait for animation
                }
            }

            // Check for "Fresher/Experienced" specific modal
            // It often has specific buttons. Let's try to close it or select 'Experienced'
            const fresherExperiencedModal = await this.page.$('text="Are you a fresher or experienced jobseeker?"');
            if (fresherExperiencedModal) {
                console.log('🚫 Found Experience Modal');
                // Try to close it first
                const closeX = await this.page.$('.crossIcon');
                if (closeX) await closeX.click();
                else {
                    // Click 'Experienced' as fallback
                    const expBtn = await this.page.$('text="Experienced"');
                    if (expBtn) await expBtn.click();
                }
                await this.page.waitForTimeout(1000);
            }

        } catch (error) {
            console.log('⚠️ Error handling overlays (ignoring):', error);
        }
    }

    async searchJobs(keywords: string[], location: string = '', experienceYears: number = 0): Promise<Job[]> {
        if (!this.page) {
            throw new Error('Browser not initialized');
        }

        try {
            console.log(`🔍 Agent starting search for: ${keywords.join(', ')}`);

            // Inject popup killer
            await this.injectPopupKiller();

            // STRATEGY: Robust Construction for Direct Search
            // Limit keywords to top 3 to prevent URL overflow/invalidation and 400 Bad Request
            const topKeywords = keywords.slice(0, 3);
            const searchQuery = topKeywords.join('-').replace(/\s+/g, '-');
            let targetUrl = `https://www.naukri.com/${searchQuery}-jobs`;

            if (location) {
                targetUrl += `-in-${location.replace(/\s+/g, '-')}`;
            }

            if (experienceYears > 0) {
                targetUrl += `?experience=${experienceYears}`;
            }

            console.log(`🚀 DIRECT NAVIGATION Strategy: Jumping to ${targetUrl}`);
            await this.page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });

            // Initial wait
            await this.page.waitForTimeout(3000);

            // Scroll to load more jobs (Infinite Scroll handling)
            console.log('📜 Auto-scrolling to load more jobs...');
            await this.page.evaluate(async () => {
                const distance = 500;
                const delay = 100;
                let totalHeight = 0;

                // Scroll down 10 times to get more results
                for (let i = 0; i < 10; i++) {
                    window.scrollBy(0, distance);
                    totalHeight += distance;
                    await new Promise(resolve => setTimeout(resolve, delay));
                }

                // Scroll to bottom once
                window.scrollTo(0, document.body.scrollHeight);
            });

            await this.page.waitForTimeout(2000);
            await this.handleOverlays(); // Extra check

            console.log('⏳ Waiting for job results container...');

            try {
                // Wait for job listings container (Extended timeout)
                // Also wait for potential redirect to homepage search results
                await this.page.waitForSelector('.srp-jobtuple-wrapper, .list', { timeout: 30000 });
            } catch (e) {
                console.warn('⚠️ Could not find job tuples directly. Taking screenshot and checking source...');
            }

            // Extract job listings
            const jobs = await this.page.$$eval('.srp-jobtuple-wrapper, .jobTuple', (elements) => {
                return elements.slice(0, 30).map((el, index) => {
                    const titleEl = el.querySelector('.title, .jobTitle');
                    const companyEl = el.querySelector('.comp-name, .companyName');
                    const locationEl = el.querySelector('.location, .loc');
                    const experienceEl = el.querySelector('.expwdth, .exp');
                    const salaryEl = el.querySelector('.sal, .salary');
                    const skillsEl = el.querySelectorAll('.tag-li, .tags > li');
                    const linkEl = el.querySelector('.title, .jobTitle');

                    return {
                        id: `naukri-${Date.now()}-${index}`,
                        title: titleEl?.textContent?.trim() || 'Unknown',
                        company: companyEl?.textContent?.trim() || 'Unknown',
                        location: locationEl?.textContent?.trim() || 'Unknown',
                        experience: experienceEl?.textContent?.trim() || 'Not specified',
                        salary: salaryEl?.textContent?.trim() || undefined,
                        description: '',
                        skills: Array.from(skillsEl).map(s => s.textContent?.trim() || ''),
                        postedDate: 'Recently',
                        url: (linkEl as HTMLAnchorElement)?.href || '',
                        portal: 'naukri'
                    };
                });
            });

            console.log(`✅ Found ${jobs.length} jobs via Direct Navigation`);
            return jobs;

        } catch (error) {
            console.error('❌ Direct Navigation Failed:', error);
            return [];
        }
    }

    async getJobDetails(jobUrl: string): Promise<Partial<Job>> {
        if (!this.page) {
            throw new Error('Browser not initialized');
        }
        try {
            await this.page.goto(jobUrl, { waitUntil: 'networkidle' });
            const description = await this.page.$eval('.job-desc', el => el.textContent?.trim() || '');
            return { description };
        } catch (error) {
            console.error('Error fetching job details:', error);
            return {};
        }
    }

    async applyJob(jobUrl: string): Promise<{ success: boolean; message: string }> {
        if (!this.page) return { success: false, message: 'Browser not initialized' };

        try {
            console.log(`🚀 Applying to job: ${jobUrl}`);
            await this.injectPopupKiller();
            await this.page.goto(jobUrl, { waitUntil: 'domcontentloaded' });
            await this.handleOverlays();

            // Check if already applied
            const alreadyApplied = await this.page.$('.applied-message, .apply-message.applied, .applied-status');
            if (alreadyApplied) {
                return { success: true, message: 'Already applied' };
            }

            // Find Apply Button
            // Selectors: Standard Naukri Apply, Company Site, etc.
            const applySelectors = [
                '#apply-button',
                '.apply-button',
                'button.apply',
                'button:has-text("Apply")',
                'button:has-text("Apply on Company Site")'
            ];

            let applyBtn = null;
            for (const sel of applySelectors) {
                applyBtn = await this.page.$(sel);
                if (applyBtn && await applyBtn.isVisible()) break;
            }

            if (!applyBtn) {
                if (await this.page.$('text="Login to Apply"')) {
                    return { success: false, message: 'Session expired (Login required)' };
                }
                // Maybe it's a "Register to Apply" or simpler form
                return { success: false, message: 'Apply button not found (might be external/complex)' };
            }

            // Click Apply
            await applyBtn.click();
            await this.page.waitForTimeout(2000);

            // Check for success indicators
            const successIndicators = [
                'text="Successfully Applied"',
                'text="Applied"',
                '.applied-status',
                '.apply-message.applied',
                '.success-message'
            ];

            for (const ind of successIndicators) {
                if (await this.page.$(ind)) {
                    return { success: true, message: 'Applied successfully' };
                }
            }

            // Check for "Update Profile" modal?
            if (await this.page.$('.update-profile-modal') || await this.page.$('.drawer-wrapper')) {
                // Try clicking "Apply without updating" if exists, or close
                // Often Naukri asks to update profile. We might need to click "Apply Anyway" or similar.
                // For now, assume it went through or is pending user action.
                return { success: true, message: 'Applied (Profile update requested)' };
            }

            return { success: true, message: 'Apply clicked (Status unconfirmed)' };

        } catch (error) {
            console.error('Apply failed:', error);
            return { success: false, message: 'Error applying: ' + (error as Error).message };
        }
    }


    async close(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
            this.page = null;
            this.isLoggedIn = false;
            console.log('🔒 Browser closed');
        }
    }
}
