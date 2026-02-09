# FreeJobAI UX Flow (MVP)

**Goal**: Get the user from “I hope this helps” to “I just applied faster and better” in under 10 minutes.

## ACT 1: FIRST LAUNCH (0–30s)
### Screen 1: Welcome / Identity Anchor
- **Logo**: FreeJobAI
- **Copy**: “Apply to jobs with clarity, not chaos.”
- **CTA**: [Sign in to continue]
- **Trust Reassurance**: “FreeJobAI works with you. Nothing is sent without your approval.”

## ACT 2: AUTHENTICATION (30–90s)
### Screen 2: Browser-based Login (Web)
- Redirects to `freejobai.com`.
- **Auth**: Email / Google / LinkedIn.
- **Micro-Consent**: ☑ “I want help applying to jobs faster (I stay in control)”

### Screen 3: Account Sync (In App)
- **Animation**: “Syncing your workspace…”
- **Checklist**: Profile ✔, Secure session ✔, Preferences ✔.

## ACT 3: FIRST VALUE MOMENT (2–4m)
### Screen 4: Resume Intake
- **Headline**: “Let’s understand your profile.”
- **Actions**: [Upload PDF/DOCX] or [Skip for now].
- **Reassurance**: “We don’t add or invent anything. Ever.”

### Screen 5: Resume Understanding (Magic Moment #1)
- **Processing**: “Reading your experience…”
- **Feedback**: Displays Likely Roles, Experience Level, Core Strengths.
- **Actions**: [Looks right → Continue] or [Edit anything].

## ACT 4: JOB INPUT (4–6m)
### Screen 6: Bring a Job
- **Action**: Paste Job Description or Job URL.
- **Escape Hatch**: [I’ll apply later].

### Screen 7: Match Analysis (Magic Moment #2)
- **Feedback**: Match Strength (Strong/Medium/Weak).
- **Details**: What fits, What’s weak, Plain English explanation.
- **Actions**: [Tailor my resume] or [Skip this job].

## ACT 5: ASSISTED APPLY (6–9m)
### Screen 8: Resume Tailoring
- **View**: Side-by-side (Original vs. Tailored).
- **Log**: “What changed and why”.
- **Actions**: [Use this version] or [Keep original].

### Screen 9: Application Assistance
- **Overlay/Panel**: 
    - Suggested answers for form fields.
    - Confidence indicators.
    - “Review before submitting” badges.
- **Banner**: “Nothing is submitted automatically.”

## ACT 6: THE WIN (9–10m)
### Screen 10: Application Logged 🎯
- **Feedback**: “Application saved” (Company, Role, Resume used).
- **Retention Hooks**: [Want help with the next one?] or [Track my applications].

---

## Constraints (Strict)
- **No AI Buzzwords**: Use plain language ("reading", "finding", "suggesting").
- **No Auto-Apply**: Every submit button must be clicked by a human.
- **No Scraping**: We only parse the job text the user provides or points to.

## Success Metrics
1. **Velocity**: Time from launch → first apply.
2. **Onboarding**: % users completing resume upload.
3. **Trust**: % users accepting match scores and tailoring suggestions.
4. **Retention**: % users returning to track applications.
