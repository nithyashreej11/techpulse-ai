# Document 2: System Architecture – TechPulse AI

## 1. High-Level System Architecture

TechPulse AI follows a decoupled, three-tier client-server architecture composed of a Progressive Web App (PWA) client, a high-performance Node.js / Express REST API backend, a cloud-hosted MongoDB Atlas document store, and high-speed external AI inference via Groq.

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (Mobile & Desktop)"]
        Browser["Mobile / Desktop Web Browser"]
        PWA["React 18 + Vite PWA Application"]
        SW["Service Worker (Workbox CacheFirst / NetworkFirst)"]
        Manifest["Web App Manifest (Standalone Mode)"]
        Browser --> PWA
        PWA <--> SW
    end

    subgraph CDN ["Edge Delivery & Hosting"]
        VercelEdge["Vercel Edge CDN (Static Assets & PWA Cache)"]
    end

    subgraph BackendAPI ["Backend API Layer (Node.js + Express + TypeScript)"]
        Security["Helmet & CORS & Express Rate Limiters"]
        AuthMiddleware["JWT Authentication Middleware (Bearer Token)"]
        Router["Express REST API Router (/api/*)"]
        
        subgraph Services ["Core Services"]
            AIProvider["Groq AI Provider (openai/gpt-oss-120b)"]
            SearchService["Tavily Search Grounding Service"]
            IngestionService["News Ingestion & Deduplication Service"]
            Scheduler["Cron Scheduler (7:00 AM IST)"]
        end
    end

    subgraph ExternalServices ["External Intelligence & Inference"]
        GroqAPI["Groq Cloud API (Llama / GPT-OSS / Qwen)"]
        TavilyAPI["Tavily AI Search Engine"]
        ArXiv["arXiv API (cs.AI, cs.LG, cs.CL)"]
        HF["Hugging Face Daily Papers API"]
        HN["Hacker News Algolia API"]
        TechFeeds["TechCrunch & The Verge RSS"]
    end

    subgraph Persistence ["Database Layer"]
        Atlas[("MongoDB Atlas Cloud Cluster (M0)")]
    end

    PWA <-->|HTTPS REST Requests| VercelEdge
    VercelEdge <-->|Proxy / API Calls| Security
    Security --> AuthMiddleware --> Router
    Router --> Services
    AIProvider <-->|REST / TLS| GroqAPI
    SearchService <-->|REST / TLS| TavilyAPI
    IngestionService --> ArXiv & HF & HN & TechFeeds
    IngestionService --> AIProvider
    Scheduler --> IngestionService
    Services <-->|Mongoose ODM / TLS| Atlas
```

---

## 2. Frontend Architecture
The client application is built with **React 18**, **TypeScript**, and **Vite**, styled using **Tailwind CSS**, and packaged as a Progressive Web App via **`vite-plugin-pwa`**.

```mermaid
flowchart LR
    subgraph ClientApp ["client/src"]
        Main["main.tsx (Vite Entry & SW Registration)"]
        App["App.tsx (React Router v7)"]
        
        subgraph StateManagement ["Context Providers"]
            AuthContext["AuthContext (User, Token, Login, Logout)"]
            BookmarkContext["BookmarkContext (Bookmarks, Saved Topics, Streaks)"]
        end
        
        subgraph Presentation ["Pages & Common Components"]
            Dash["DashboardPage"]
            News["NewsFeedPage"]
            Models["ModelTrackerPage"]
            Hub["LearningHubPage"]
            Disc["DailyDiscoveryPage"]
            Chat["ChatbotPage"]
            PKM["PKMPage"]
            Nav["Navbar & Sidebar & MobileNav"]
            PWAInstall["PWAInstallPrompt"]
        end
        
        subgraph Network ["Services Layer"]
            AxiosInstance["api.ts (Axios + JWT Request/Response Interceptors)"]
        end
    end

    Main --> App
    App --> AuthContext --> BookmarkContext
    BookmarkContext --> Presentation
    Presentation --> AxiosInstance
```

### Key Frontend Structural Patterns:
1. **Centralized Axios Interceptor (`src/services/api.ts`):** Automatically injects the JWT `Authorization: Bearer <token>` into all outgoing HTTP requests and intercepts `401 Unauthorized` responses to clear invalid sessions.
2. **Context-Driven Global State (`AuthContext.tsx` & `BookmarkContext.tsx`):** Provides instant optimistic UI updates for bookmarking, notes, and streak tracking without prop-drilling.
3. **Adaptive Mobile Viewport Strategy:** Uses bottom touch navigation on viewports $< 768\text{px}$ (`MobileNav.tsx`) and an ergonomic collapsible sidebar on desktop viewports (`Sidebar.tsx`).
4. **PWA Runtime Strategy:** Configured via Workbox to use `NetworkFirst` for news articles and `StaleWhileRevalidate` for learning curriculum topics, ensuring users can review study materials even when offline.

---

## 3. Backend Architecture
The server is structured into an layered architecture where HTTP concerns, route definitions, controllers, business services, and database persistence are strictly separated.

```text
server/
├── src/
│   ├── config/          # Database connection, validated environment loader
│   ├── controllers/     # Request validation, response formatting, status codes
│   ├── middleware/      # JWT authentication, IP rate limiting, centralized error handling
│   ├── models/          # Mongoose schema definitions and compound text indexes
│   ├── routes/          # Express route mounting
│   ├── services/
│   │   ├── ai/          # Groq AI provider abstraction (IAIProvider)
│   │   ├── ingestion/   # RSS, arXiv, Hugging Face, HackerNews scrapers + SHA-256 deduplication
│   │   ├── search/      # Tavily search retrieval grounding with Algolia fallback
│   │   ├── scheduler/   # node-cron 7:00 AM IST scheduling engine
│   │   └── seed/        # Initial verified datasets verification and auto-seeding
│   ├── app.ts           # Express application composition & security middleware
│   └── server.ts        # Process entrypoint & graceful shutdown handlers
```

---

## 4. News Ingestion Pipeline Architecture

```mermaid
sequenceDiagram
    autonumber
    participant Cron as Cron Service / GitHub Action
    participant Ingestion as NewsIngestionService
    participant Sources as External Feeds (arXiv, HF, HN, TechCrunch)
    participant Groq as Groq Provider (openai/gpt-oss-120b)
    participant DB as MongoDB Atlas

    Cron->>Ingestion: Trigger Ingestion (Daily 7:00 AM IST or Manual)
    Ingestion->>Sources: Parallel fetch of candidate articles
    Sources-->>Ingestion: Array of RawFeedItems (titles, links, snippets)
    
    loop For each candidate item
        Ingestion->>Ingestion: Compute SHA-256 Hash(title + link)
        Ingestion->>DB: Check if Hash or URL exists
        alt Already Ingested
            DB-->>Ingestion: Record Exists -> Skip duplicate
        else New Article
            DB-->>Ingestion: Record Not Found
            Ingestion->>Groq: Generate Technical Analysis (JSON)
            Groq-->>Ingestion: { summary, technicalExplanation, whyItMatters, careerRelevance, category, tags, score }
            Ingestion->>DB: Article.create(...)
        end
    end
    Ingestion-->>Cron: Ingestion Summary { processed, inserted, duplicatesSkipped }
```

---

## 5. Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    participant User as Client Browser
    participant API as /api/auth/login
    participant Mongo as MongoDB Atlas (User Collection)

    User->>API: POST { email, password }
    API->>Mongo: User.findOne({ email })
    alt User Not Found
        Mongo-->>API: null
        API-->>User: 401 Unauthorized
    else User Exists
        Mongo-->>API: User Document (bcrypt hash)
        API->>API: bcrypt.compare(candidate, hash)
        alt Password Mismatch
            API-->>User: 401 Unauthorized
        else Password Valid
            API->>API: jwt.sign({ userId, email, role }, JWT_SECRET, 7d)
            API-->>User: 200 OK { token, user: { id, email, name, skills } }
            User->>User: Store token in localStorage ('techpulse_token')
        end
    end
```

---

## 6. Deployment Architecture
- **Frontend Hosting:** Deployed on **Vercel** with global Edge CDN caching, automatic HTTPS, SPA rewrites, and PWA manifest headers.
- **Backend Hosting:** Deployed as a Node.js web service on **Render** (or Koyeb/Railway) exposing an HTTPS REST API.
- **Database:** Hosted on **MongoDB Atlas** M0 Cluster with multi-region replica sets and TLS encryption in transit and at rest.
- **Automated Cron Trigger:** Configured via **GitHub Actions** (`.github/workflows/daily-ingestion.yml`) running at `30 1 * * *` UTC (7:00 AM IST) which sends an authenticated POST request with `x-cron-secret` to wake the server and execute news ingestion.
