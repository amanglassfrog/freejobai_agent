# System Architecture (Active Implementation)

## 1. Core Principle
FreeJobAI is an **identity-linked assistant**. It is a client-side execution tool tied to a centralized cloud memory.
- Every action is user-initiated.
- Every user has a persistent identity.
- The desktop app is a client, not a rogue agent.
- The cloud is the brain + memory.

## 2. Identity Model
### Layer 1: Account Identity (Mandatory)
- **Source**: Email + OTP or Google/LinkedIn OAuth.
- **Attributes**: User ID, Email, Signup source, Country, Role intent.
- **Purpose**: Legal anchor and centralized control.

### Layer 2: Professional Graph (Progressive & Consent-Based)
- **Source**: Resumes, applications, inferred skills, career intent.
- **Rule**: Full transparency. User can view/edit/delete what the system "knows" at any time.

### Layer 3: Behavioral Signals (Aggregated & Non-creepy)
- **Source**: Time saved, roles skipped, conversion rates.
- **Rule**: Aggregated patterns only. No keystrokes, no passwords.

### Layer 4: Employer Signals (Aggregated & Silent)
- **Source**: Role titles, skills in demand, geography, seniority, interview outcomes (user-reported).
- **Purpose**: Collect data to prove value to future employers ("We know what candidates apply to and what works").
- **Rule**: Fully anonymized. Aggregated at the market level.

## 3. Component Breakdown
### A. Online Portal (freejobai.com) - The Control Tower
- **Stack**: Next.js, Auth (Neon Auth), Postgres.
- **Features**: 
  - **Seeker**: Signup/Login, Resume Management, Application History.
  - **Employer (Layer 1)**: Market Insight Dashboard (Anonymized).
  - **Employer (Layer 2)**: Smart JD Validator.

### B. Desktop Application - The Hands
- **Stack**: Electron.
- **Mechanism**: No internal auth logic. Redirects to web portal for login. Receives token.
- **Features**: Local execution of user-confirmed actions, syncing state from cloud.
- **Silent Tagging**: Every local parse/match action triggers a silent market categorization (Layer 4).

### C. Antigravity - The Intelligence Layer
- **Residency**: Hybrid (Cloud for memory/models + Local for context).
- **Control**: Always tied to `user_id`. Decisions are logged and explainable.
- **Employer Value**: Generates standard labor categories without PII leakage.

## 4. Employer Monetization Layers
1. **Layer 1 (Insight)**: Dashboard access for market trends and skill supply.
2. **Layer 2 (Validation)**: Analyzing employer JDs for market realism and candidate fit predictions.
3. **Layer 3 (Access)**: Candidate discovery via user opt-in only.

## 5. Login Flow
1. User opens Desktop App.
2. App redirects to `freejobai.com/login` in system browser.
3. User authenticates on the portal.
4. Portal issues Access Token + Refresh Token + Hashed Device ID.
5. Desktop app receives token and syncs Profile/Resumes.

## 6. MVP Scope (Frozen)
### Portal
- High-conversion Landing Page (8 sections).
- Signup / login logic.
- Resume upload.
- Employer Insight Dashboard (Static Preview).

### Desktop App
- Login via portal redirect.
- Resume parsing (via Antigravity).
- Job match assist (via Antigravity).
- Assisted application (Pre-filling, no auto-submit).
- **Silent Market Tagging**.

### Antigravity
- Resume Extraction logic.
- Job-to-Profile Matching logic.
- **Market Categorization logic**.
