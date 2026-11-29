# Document 5: Backend Deep Dive – TechPulse AI

## 1. Directory Structure

```text
server/
├── src/
│   ├── config/
│   │   ├── env.ts                   # Validated environment loader with defaults
│   │   └── db.ts                    # Mongoose Atlas connection manager with event hooks
│   ├── controllers/
│   │   ├── authController.ts        # Register, login, token issuance, profile update
│   │   ├── dashboardController.ts   # Aggregation pipeline for "What You Should Know Today"
│   │   ├── newsController.ts        # News querying, category filtering, manual ingestion
│   │   ├── modelsController.ts      # Model specs and side-by-side comparison matrix
│   │   ├── learningController.ts    # 11-pillar curriculum querying & completion tracker
│   │   ├── discoveryController.ts   # Daily lesson & 3-question quiz validation
│   │   ├── chatController.ts        # Groq conversation threads & search grounding
│   │   ├── companyController.ts     # Company intelligence profiles & engineering blogs
│   │   ├── careerController.ts      # India tech opportunities & filters
│   │   ├── searchController.ts      # Multi-collection global search & AI synthesis
│   │   └── pkmController.ts         # Personal notes CRUD, bookmarks, streak tracking
│   ├── middleware/
│   │   ├── auth.ts                  # JWT Bearer verification middleware
│   │   ├── rateLimiter.ts           # Standard, auth, and AI rate limiters
│   │   └── errorHandler.ts          # Centralized error handler
│   ├── models/
│   │   ├── User.ts                  # User schema with bcrypt pre-save hash & comparePassword
│   │   ├── Article.ts               # Ingested news with SHA-256 contentHash & text index
│   │   ├── ModelRelease.ts          # AI models with verified benchmarks & pricing
│   │   ├── LearningTopic.ts         # 11-pillar topic structure & 3 explanation levels
│   │   ├── DailyDiscovery.ts        # 5-min discovery lesson & 3-question quiz schema
│   │   ├── UserProgress.ts          # Streaks, quiz scores, bookmarked articles, saved topics
│   │   ├── Note.ts                  # Personal Markdown notes with tags & collection folders
│   │   ├── ChatThread.ts            # Persistent conversation threads with search citations
│   │   ├── Company.ts               # Company overview, AI initiatives, engineering blogs
│   │   └── JobOpportunity.ts        # Job openings with Bengaluru/Hyderabad focus
│   ├── routes/                      # Express route modules (/api/*)
│   ├── services/
│   │   ├── ai/aiProvider.ts         # Groq provider abstraction (IAIProvider)
│   │   ├── ingestion/newsIngestionService.ts # RSS & API news ingestion + deduplication
│   │   ├── search/searchService.ts  # Tavily search grounding with HackerNews fallback
│   │   ├── scheduler/cronService.ts # node-cron 7:00 AM IST scheduler
│   │   └── seed/seedData.ts         # System verification & default dataset seeding
│   ├── scripts/
│   │   └── runIngestion.ts          # Standalone CLI ingestion test runner
│   ├── app.ts                       # Express application composition
│   └── server.ts                    # HTTP server listener & graceful shutdown
├── package.json
└── tsconfig.json
```

---

## 2. Server Initialization Flow (`server.ts`)
When the backend process starts:
1. `ENV` configuration is loaded from `.env` via `dotenv`.
2. `connectDB()` connects to MongoDB Atlas over TLS with a connection timeout of 8000ms.
3. `seedInitialData()` verifies that the admin user (`admin@techpulse.ai`), foundation models, company profiles, Indian career listings, 11-pillar curriculum topics, and daily discoveries exist. If not, it seeds them automatically.
4. `cronService.initScheduler()` registers the 7:00 AM IST (`30 1 * * *` UTC) automated ingestion job.
5. Express `app.listen()` binds to the assigned `PORT` (default 5001 locally, or 10000 on Render).
6. Graceful shutdown listeners (`SIGTERM`, `SIGINT`) ensure active database connections are closed cleanly before exit.

---

## 3. Middleware Pipeline (`app.ts`)
Every incoming HTTP request passes through an orderly chain of security and parsing middleware:

```mermaid
flowchart LR
    Req[Incoming HTTP Request] --> Helmet[Helmet Security Headers]
    Helmet --> CORS[CORS Origin Filter]
    CORS --> Parser[Body Parser JSON/URL-Encoded]
    Parser --> RateLimit[Standard IP Rate Limiter]
    RateLimit --> Auth[authenticateJWT Middleware]
    Auth --> Controller[Target Controller Action]
    Controller --> Error[errorHandler]
```

1. **Helmet:** Enforces security headers (prevents MIME-type sniffing, cross-site framing).
2. **CORS:** Allows cross-origin requests from the client domain with specific allowed headers (`Content-Type`, `Authorization`, `x-cron-secret`).
3. **Rate Limiting:**
   - Global: 300 requests per 15 minutes per IP (`standardRateLimiter`).
   - Auth endpoints (`/api/auth/login`, `/register`): 30 attempts per 15 minutes (`authRateLimiter`).
   - AI generation (`/api/chat/threads/:id/message`, `/api/search/synthesize`): 20 requests per minute (`aiRateLimiter`).
4. **JWT Authentication (`middleware/auth.ts`):** Validates the `Authorization: Bearer <token>` header, decodes `{ userId, email, role }`, and attaches it to `req.user`.

---

## 4. Error Handling Strategy (`middleware/errorHandler.ts`)
Errors thrown anywhere in asynchronous controller execution are forwarded to the centralized error handler:
```typescript
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction): void => {
  console.error('[ServerError]', err.stack || err);
  const statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
```
In development, full stack traces are returned for rapid debugging; in production, raw stack traces are sanitized to prevent information leakage.

---

## 5. Background Jobs & Scheduler (`services/scheduler/cronService.ts`)
- **Node-Cron Scheduler:** Schedules daily updates at `30 1 * * *` UTC (7:00 AM IST).
- **Overlapping Protection:** An internal `isRunning` boolean guard ensures that if an ingestion run takes longer than expected, concurrent runs are safely skipped.
- **Webhook Endpoint (`POST /api/news/ingest`):** Allows automated cloud schedulers (such as the GitHub Actions daily workflow) to trigger news ingestion using an authenticated header `x-cron-secret: <CRON_SECRET>` without needing a user login session.
