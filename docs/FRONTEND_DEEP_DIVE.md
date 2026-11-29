# Document 4: Frontend Deep Dive – TechPulse AI

## 1. Directory Structure

```text
client/
├── public/
│   ├── favicon.ico             # 64x64 multi-resolution favicon
│   ├── manifest.json           # Standalone web app manifest
│   └── icons/
│       ├── icon.svg            # Scalable vector source
│       ├── icon-192.png        # 192x192 home screen icon
│       └── icon-512.png        # 512x512 splash screen & maskable icon
├── src/
│   ├── assets/                 # Static styles & assets
│   ├── components/
│   │   └── common/
│   │       ├── Navbar.tsx           # Global header, search trigger, streak badge, user menu
│   │       ├── Sidebar.tsx          # Desktop drawer navigation with badges
│   │       ├── MobileNav.tsx        # Bottom mobile navigation bar
│   │       ├── MarkdownViewer.tsx   # Syntax-highlighted code blocks & KaTeX math
│   │       ├── MermaidChart.tsx     # Dynamic architecture diagram rendering
│   │       └── PWAInstallPrompt.tsx # Home screen installation trigger
│   ├── context/
│   │   ├── AuthContext.tsx          # JWT lifecycle, user profile, login, logout
│   │   └── BookmarkContext.tsx      # Global bookmark sets, streak counter, progress sync
│   ├── pages/
│   │   ├── DashboardPage.tsx        # Module A: What You Should Know Today, widgets, streaks
│   │   ├── NewsFeedPage.tsx         # Module B: Daily news feed with category tabs & modal
│   │   ├── ModelTrackerPage.tsx     # Module C: AI model specs & side-by-side comparison
│   │   ├── LearningHubPage.tsx      # Module D: 11-pillar topics & 3-level depth view
│   │   ├── DailyDiscoveryPage.tsx   # Module E: 5-minute discovery + 3-question quiz
│   │   ├── ChatbotPage.tsx          # Module F: Groq AI assistant with citation grounding
│   │   ├── CompaniesPage.tsx        # Module G: Company intelligence & engineering blogs
│   │   ├── CareersPage.tsx          # Module H: Verified India tech jobs & filters
│   │   ├── GlobalSearchPage.tsx     # Module I: Multi-entity search & AI synthesis
│   │   ├── PKMPage.tsx              # Module J: Personal notes, bookmarks, collections
│   │   └── LoginPage.tsx            # Protected authentication page
│   ├── services/
│   │   └── api.ts                   # Centralized Axios client with JWT interceptor
│   ├── types/
│   │   └── index.ts                 # TypeScript interfaces for all client-side models
│   ├── App.tsx                      # Route definitions & ProtectedLayout wrapper
│   ├── index.css                    # Tailwind CSS directives & glassmorphism utilities
│   ├── main.tsx                     # DOM mounting & PWA service worker registration
│   └── vite-env.d.ts                # TypeScript ambient declarations for Vite and PWA
├── index.html                       # HTML5 entrypoint with PWA & mobile viewport meta tags
├── tailwind.config.js               # Theme extensions, developer dark-mode colors
└── vite.config.ts                   # Vite build configuration with VitePWA plugin
```

---

## 2. Component Architecture & Responsibility Matrix

### 2.1 Navigation Layout (`Navbar.tsx`, `Sidebar.tsx`, `MobileNav.tsx`)
- **`Navbar.tsx`:** Renders the sticky top navigation header. Displays real-time streak count (`🔥 N Day Streak`), quick search input, news refresh button, and user profile dropdown with logout.
- **`Sidebar.tsx`:** Fixed desktop sidebar highlighting the current active module. Includes contextual badges (e.g., "R1 / 4o" on Model Tracker, "120B" on Chatbot). Automatically collapses into a drawer on mobile viewports.
- **`MobileNav.tsx`:** Fixed bottom touch navigation bar for viewports $< 768\text{px}$, offering quick thumb-accessible switching between Home, News, Hub, Chat, and Saved.

### 2.2 Rich Content Renderers (`MarkdownViewer.tsx` & `MermaidChart.tsx`)
- **`MarkdownViewer.tsx`:** Uses `react-markdown` and `remark-gfm` to render rich markdown. Code blocks feature language labels, monospace typography (`JetBrains Mono`), and a 1-click **Copy to Clipboard** button with visual feedback.
- **`MermaidChart.tsx`:** Dynamically renders Mermaid text definitions into SVG flowcharts and sequence diagrams using the `mermaid` npm package, initialized with a dark theme (`#0d1117`).

### 2.3 Mobile PWA Installation Prompt (`PWAInstallPrompt.tsx`)
- Listens for browser `beforeinstallprompt` event.
- Detects whether the app is already in standalone mode (`window.matchMedia('(display-mode: standalone)').matches`).
- On Android Chrome, provides an **"Install App"** button that invokes `event.prompt()`.
- On iOS Safari, presents instructions: *"Tap Share and choose 'Add to Home Screen'"*.

---

## 3. Global State Management

### 3.1 `AuthContext.tsx`
Handles authentication state across the application:
```typescript
interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUserSkills: (skills: string[], targetRoles: string[]) => Promise<void>;
}
```
- On mount, reads `techpulse_token` from `localStorage` and calls `/api/auth/me` to revalidate user profile and permissions.
- If the token is expired or tampered with, automatically triggers `logout()`.

### 3.2 `BookmarkContext.tsx`
Maintains in-memory `Set<string>` collections of `bookmarkedIds` and `savedTopicSlugs`:
- Optimistically updates UI elements across the Dashboard, News Feed, and Learning Hub when a user bookmarks an article or saves a topic.
- Synchronizes with `/api/pkm/progress` to maintain persistent streaks and counts.

---

## 4. API Communication Layer (`src/services/api.ts`)
All network communication flows through a single Axios instance:
1. **Base URL Resolution:** Automatically detects `import.meta.env.VITE_API_URL` in production (e.g. Render backend URL) or defaults to relative `/api` for local Vite proxying.
2. **Request Interceptor:** Injects JWT token:
   ```typescript
   api.interceptors.request.use((config) => {
     const token = localStorage.getItem('techpulse_token');
     if (token && config.headers) {
       config.headers.Authorization = `Bearer ${token}`;
     }
     return config;
   });
   ```
3. **Response Interceptor:** Intercepts `401 Unauthorized` responses and cleans up invalid storage keys.

---

## 5. Progressive Web App (PWA) Implementation
The PWA configuration in `vite.config.ts` uses `vite-plugin-pwa` with Workbox:
- **Pre-caching:** 67 core assets (JavaScript chunks, CSS, HTML, SVG and PNG icons) are precached locally on first load (3.9 MB total bundle).
- **Runtime Caching Strategies:**
  - News API (`/api/news`): `NetworkFirst` with 24-hour cache fallback.
  - Learning Curriculum (`/api/learning`): `StaleWhileRevalidate` with 7-day retention so all 11-pillar topics remain readable offline.
- **Service Worker Lifecycle (`main.tsx`):**
  Uses `registerSW({ onNeedRefresh, onOfflineReady })` to automatically apply background updates when new code is deployed.
