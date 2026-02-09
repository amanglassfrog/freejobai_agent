# AI-Powered Job Search & Matching

This feature enables automated job searching and AI-powered matching based on your CV.

## Features

1. **CV Analysis** - Upload your CV and extract skills, experience, and roles
2. **Portal Login** - Automated login to job portals (Naukri.com) using credentials from Vault
3. **Job Scraping** - Search and scrape job listings from portals
4. **AI Matching** - Calculate match percentage based on skills, experience, and role alignment
5. **Curated Recommendations** - Get top job matches sorted by relevance

## How to Use

### Step 1: Add Portal Credentials

1. Navigate to the **Vault** page in the desktop app
2. Click "Add Credential"
3. Select "Naukri.com" as the portal
4. Enter your username (email) and password
5. Save the credential

### Step 2: Upload Your CV

1. Navigate to the **Job Search** page (click "Jobs" in navigation or go to `#jobs`)
2. Click "Upload CV"
3. Select your CV file (PDF, DOC, DOCX, or TXT)
4. The system will analyze and extract:
   - Primary roles
   - Technical and functional skills
   - Years of experience
   - Industry domain
   - Seniority level

### Step 3: Login to Job Portal

1. Click "Login to Naukri.com"
2. The system will:
   - Open a browser window (visible for debugging)
   - Automatically fill in your credentials from the Vault
   - Login to Naukri.com
   - Keep the session active for job searching

### Step 4: Search & Match Jobs

1. (Optional) Enter custom keywords or location
2. Click "Search & Match Jobs"
3. The system will:
   - Search for jobs using your CV skills as keywords
   - Scrape job listings from Naukri.com
   - Calculate match percentage for each job
   - Display top matches sorted by relevance

### Step 5: Review Results

Each job match shows:
- **Match Percentage** - How well the job matches your profile (70%+ = Strong, 50-70% = Medium, <50% = Weak)
- **Matching Skills** - Skills you have that match the job requirements
- **Missing Skills** - Skills the job requires that you don't have
- **Explanation** - AI-generated explanation of the match
- **Job Details** - Title, company, location, experience required

## Architecture

### Services

1. **CVAnalyzer** (`src/main/services/CVAnalyzer.ts`)
   - Parses CV text and extracts structured profile data
   - Currently uses pattern matching (placeholder for AI integration)

2. **NaukriScraper** (`src/main/services/NaukriScraper.ts`)
   - Uses Playwright for browser automation
   - Handles login and job scraping from Naukri.com
   - Extensible to support other portals

3. **JobMatcher** (`src/main/services/JobMatcher.ts`)
   - Calculates match percentage based on:
     - Skill overlap (60% weight)
     - Experience match (20% weight)
     - Role alignment (20% weight)
   - Generates explanations and recommendations

4. **AIOrchestrator** (`src/main/services/AIOrchestrator.ts`)
   - Coordinates the entire workflow
   - Exposes IPC handlers for renderer communication

### UI Components

- **JobSearch** (`src/renderer/pages/JobSearch/JobSearch.tsx`)
  - Main UI for the job search workflow
  - Step-by-step guided process
  - Real-time status updates

## Future Enhancements

1. **AI Integration**
   - Replace pattern matching with LLM-based CV parsing (OpenAI/Claude)
   - Use AI for better job description analysis
   - Generate personalized cover letters

2. **More Portals**
   - LinkedIn
   - Indeed
   - Monster
   - Glassdoor

3. **Advanced Matching**
   - Salary expectations
   - Company culture fit
   - Career growth potential
   - Commute time/remote work preferences

4. **Application Automation**
   - Auto-fill application forms
   - Track application status
   - Schedule interviews

5. **Resume Tailoring**
   - Automatically tailor resume for each job
   - Highlight relevant skills
   - Reorder experience sections

## Technical Details

### Dependencies

- **Playwright** - Browser automation for job scraping
- **Electron** - Desktop app framework
- **React** - UI framework
- **TypeScript** - Type safety

### IPC Methods

```typescript
// CV Management
window.electronAPI.uploadCV() => Promise<{ status, profile, message }>
window.electronAPI.getCVProfile() => Promise<CVProfile | null>

// Job Scraping
window.electronAPI.initJobScraper(portal: string) => Promise<{ status, message }>
window.electronAPI.searchAndMatchJobs(params) => Promise<{ status, matches, message }>
window.electronAPI.closeJobScraper() => Promise<{ status }>
```

### Data Structures

```typescript
interface CVProfile {
    primary_roles: string[];
    core_skills: {
        technical: string[];
        functional: string[];
    };
    years_of_experience: Record<string, number>;
    industry_domain: string;
    seniority_level: 'junior' | 'mid' | 'senior';
    uncertainties: string[];
}

interface Job {
    id: string;
    title: string;
    company: string;
    location: string;
    experience: string;
    salary?: string;
    description: string;
    skills: string[];
    postedDate: string;
    url: string;
    portal: string;
}

interface JobMatch {
    job: Job;
    matchPercentage: number;
    matchingSkills: string[];
    missingSkills: string[];
    explanation: string;
    recommendation: 'strong' | 'medium' | 'weak';
}
```

## Troubleshooting

### Browser doesn't open
- Make sure Playwright is installed: `npm install playwright`
- Check if credentials are saved in Vault

### Login fails
- Verify credentials in Vault are correct
- Check if Naukri.com has changed their login page structure
- Look at browser window for CAPTCHA or 2FA requirements

### No jobs found
- Try different keywords
- Check if you're logged in successfully
- Verify your CV has been uploaded

### Low match percentages
- Ensure your CV has detailed skills and experience
- Try searching with more specific keywords
- Update your CV with relevant technologies

## Development

To modify the job search logic:

1. **CV Parsing**: Edit `CVAnalyzer.ts` - add more sophisticated extraction
2. **Portal Support**: Create new scraper class similar to `NaukriScraper.ts`
3. **Matching Algorithm**: Modify `JobMatcher.ts` - adjust weights and scoring
4. **UI**: Update `JobSearch.tsx` - add filters, sorting, etc.

## Privacy & Security

- Credentials are encrypted and stored locally using electron-store
- Browser automation runs locally on your machine
- No data is sent to external servers (except job portals)
- CV data is stored in memory only during the session
