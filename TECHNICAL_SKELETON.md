# Technical Skeleton: FreeJobAI MVP

## 1. Recommendation: Electron
For the MVP, I recommend **Electron** over Tauri.
**Reasoning**: Screen 9 (Application Assistance) requires overlaying or attaching a side-panel to third-party job application pages. Electron's `BrowserView` and `webContents` APIs provide more mature and fine-grained control for interacting with external web content than Tauri's currently evolving multi-window/webview isolation features. This ensures reliability for the "controlled browser" requirement.

## 2. High-Level Folder Structure
```text
/
├── apps/
│   ├── desktop/            # Electron Application
│   │   ├── src/
│   │   │   ├── main/       # Main process (Auth handling, BrowserView control)
│   │   │   ├── renderer/   # UI (React/Vanilla) - Screens 1, 3, 4, 5, 6, 7, 8, 10
│   │   │   └── preload/    # Secure bridge
│   │   └── package.json
│   │
│   └── web-portal/         # Next.js Application
│       ├── src/
│       │   ├── app/        # Routes (Login - Screen 2, Profile, History)
│       │   ├── api/        # Stubbed API Endpoints
│       │   └── components/
│       └── package.json
│
├── packages/
│   ├── shared/             # Shared Types & Constants
│   └── antigravity/        # Intelligence Logic (Prompts & Evaluators)
│
└── SKELETON.md             # This document
```

## 3. App Routing Map
| Act | Screen | Location | Route / State |
| :--- | :--- | :--- | :--- |
| **1** | 1. Welcome | Desktop | `/welcome` |
| **2** | 2. Login | Web | `freejobai.com/login` |
| **2** | 3. Sync | Desktop | `/sync` |
| **3** | 4. Resume Intake | Desktop | `/resume/upload` |
| **3** | 5. Resume Analysis | Desktop | `/resume/confirm` |
| **4** | 6. Job Input | Desktop | `/job/input` |
| **4** | 7. Match Analysis | Desktop | `/job/match` |
| **5** | 8. Resume Tailor | Desktop | `/job/tailor` |
| **5** | 9. Assisted Apply | Desktop | `/job/apply` (Controlled BrowserView) |
| **6** | 10. Success | Desktop | `/job/success` |

## 4. Auth & Token Flow
### Implementation Outline
1. **Trigger**: User clicks "Sign In" in Desktop App.
2. **Redirect**: App opens system browser to `freejobai.com/login?callback=freejobai://auth`.
3. **Session**: User logs in via NextAuth.js (Google/LinkedIn) on the Web Portal.
4. **Handoff**: Portal generates a short-lived `auth_code` and redirects to `freejobai://auth?code=XYZ`.
5. **Exchange**: Electron app captures the deep link, exchanges `auth_code` via a secure API call for `access_token` and `refresh_token`.
6. **Storage**: tokens are stored in the system **Keychain** (macOS) or **Credential Manager** (Windows) using `keytar` or similar.

## 5. Stubbed API Endpoints (Next.js)
- `POST /api/auth/token`: Exchange code for tokens.
- `POST /api/resume/upload`: Store resume metadata in Postgres (File stays local or in encrypted S3).
- `GET /api/user/profile`: Fetch Professional Graph (Layer 2).
- `POST /api/track/application`: Log a new application entry.

## 6. Antigravity Integration Points (TODOs)
- `TODO: [Intelligence]`: Implement `apps/desktop/src/main/antigravity/parser.ts` using Logic Section 1.
- `TODO: [Intelligence]`: Implement `apps/desktop/src/main/antigravity/matcher.ts` using Logic Section 2.
- `TODO: [Intelligence]`: Implement `apps/desktop/src/main/antigravity/tailor.ts` using Logic Section 3.
- `TODO: [Intelligence]`: Implement `apps/desktop/src/main/antigravity/form-filler.ts` using Logic Section 4.

## 7. Security & Boundaries
- **No Passwords**: The Desktop app never touches a password field.
- **Controlled Browser**: The `BrowserView` for applications will have `nodeIntegration: false` and `contextIsolation: true`.
- **Anonymization**: Telemetry data (Time saved) is stripped of PII before being sent to `/api/telemetry`.
