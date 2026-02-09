import { chromium } from 'playwright';
(async () => {
    console.log('🚀 Launching standalone browser test...');
    const browser = await chromium.launch({
        headless: true, // Keep it headless for remote test
        args: ['--disable-blink-features=AutomationControlled']
    });
    const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
    });
    const page = await context.newPage();
    try {
        console.log('🌐 Navigating to Naukri Homepage...');
        await page.goto('https://www.naukri.com/', { waitUntil: 'domcontentloaded' }); // Use domcontentloaded for faster interaction check
        console.log(`✅ Loaded: "${await page.title()}" at ${page.url()}`);
        // Wait a bit for dynamic content
        await page.waitForTimeout(3000);
        // Dump all inputs to find the correct selector
        const inputs = await page.$$eval('input', (els) => els.map(el => ({
            id: el.id,
            className: el.className,
            placeholder: el.placeholder,
            name: el.name
        })));
        console.log('🔍 Found inputs:', JSON.stringify(inputs, null, 2));
        // Attempt to find the relevant search input
        const searchInput = inputs.find(i => (i.placeholder && i.placeholder.includes('Enter skills')) ||
            (i.className && i.className.includes('suggestor-input')));
        if (searchInput) {
            console.log(`✅ Likely Search Input: CLASS="${searchInput.className}", PH="${searchInput.placeholder}"`);
        }
        else {
            console.error('❌ Could not identify Likely Search Input based on heuristics.');
        }
    }
    catch (error) {
        console.error('❌ Test failed:', error);
    }
    finally {
        await browser.close();
        console.log('🔒 Browser closed');
    }
})();
//# sourceMappingURL=verify-naukri.js.map