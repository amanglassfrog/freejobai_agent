# FreeJobAI MVP Definition

## 1. Ground Rules
- **Desktop-first, user-controlled, consent-heavy**: The user is always in the driver's seat.
- **Assisted actions, never silent automation**: Every action is visible and requires confirmation.
- **Demo-able within 7 days**: Every step must result in a demo-able outcome.

## 2. User Persona (MVP)
- **Experience**: 0–7 years.
- **Roles**: Tech / digital roles (engineer, analyst, product, ops).
- **Status**: Actively applying.
- **Device**: Desktop/laptop user, comfortable with Chrome.
- **Excluded**: Govt jobs, blue-collar, mass fresher portals.

## 3. First-Launch User Flow
1. **Installation**: User installs desktop app.
2. **Onboarding**: App explains: “I help you apply faster. I run on your device.”
3. **Resume Upload**: User uploads resume (PDF/DOCX).
4. **Extraction**: App extracts Skills, Roles, and Experience.
5. **Preferences**: User confirms Role, Location, and Salary range.
6. **Discovery**: App shows 10 relevant jobs.
7. **Application Start**: User clicks "Apply".
8. **Controlled Browser**: App opens job page in a controlled browser.
9. **Assistance**: App pre-fills available fields.
10. **Review**: User reviews the filled information.
11. **Submission**: User clicks "Submit".
12. **Tracking**: Application appears in the internal tracker.

## 4. MVP Success Definition
A user can: **Install FreeJobAI → upload resume → see relevant jobs → apply to one job with help → see it tracked.**

## 5. Antigravity's Role (Support Intelligence)
- Resume parsing (skills, experience).
- Job-to-profile similarity scoring.
- Simple resume tailoring (rule-based + prompt).
- *Strictly no autonomy or learning loops in Step 1.*

## 6. Data Boundaries
- **Local Storage**: Resume stays local and encrypted.
- **No Credentials**: User credentials are never stored.
- **Browser Context**: Automation uses the user's own browser session.
- **Backend Communication**: Only anonymized skill vectors, Job IDs, and outcome flags.

## 7. "Not Now" List (Out of Scope)
- Mass auto-apply.
- Job crawling wars.
- Employer dashboards.
- AI “career advice”.
- Layer 2 monetization.
- Mobile app.
