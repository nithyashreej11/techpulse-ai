# Document 11: Technical Interview Preparation – TechPulse AI

This document prepares you to explain TechPulse AI in technical interviews for **Software Engineer (SDE)**, **Full-Stack Developer**, **Backend Engineer**, and **AI/ML Engineer** roles.

---

## Category 1: Project Overview & Architecture

### Q1 (Beginner): What is TechPulse AI and what motivated you to build it?
**Model Answer:**  
"TechPulse AI is a personal technology intelligence Progressive Web Application (PWA) that I built to solve information overload and fragmentation in modern computer science and AI. As an AI & ML student, critical breakthroughs are scattered across arXiv preprints, Hacker News, Hugging Face, and corporate engineering blogs. I wanted an autonomous platform that ingests these sources daily, deduplicates them using cryptographic hashing, enriches them with deep technical explanations and career takeaways using Groq, and packages everything into an installable mobile application with active learning checks and technical interview preparation."

### Q2 (Intermediate): How is the system decoupled between the client, backend, and external services?
**Model Answer:**  
"The project follows a modular, three-tier architecture. The frontend is a React 18 single-page application bundled with Vite and Tailwind CSS, operating as a standalone PWA via service workers. The backend is an Express.js and TypeScript REST API with centralized security middleware, rate limiting, and JWT authentication. The persistence layer is hosted on MongoDB Atlas using Mongoose ODM with compound text indexes for search. External intelligence uses Groq for high-speed inference (LPU-accelerated) and Tavily AI for search-grounded retrieval. The services are decoupled via standard HTTP/JSON contracts, allowing individual components to be refactored or scaled independently."

### Q3 (Advanced): How does TechPulse AI solve the cold-start problem of sleeping free-tier backend services?
**Model Answer:**  
"Free cloud container tiers (such as Render) spin down web service instances after 15 minutes of inactivity, which would cause an in-process `node-cron` scheduler to miss the scheduled 7:00 AM IST daily refresh. To solve this without requiring paid infrastructure, I implemented a hybrid scheduling strategy:
1. An in-process `node-cron` scheduler runs whenever the backend is active.
2. A scheduled **GitHub Actions workflow** (`.github/workflows/daily-ingestion.yml`) triggers daily at `30 1 * * *` UTC (7:00 AM IST) on GitHub's always-on runners, dispatching an authenticated HTTP POST request with an `x-cron-secret` header to `/api/news/ingest`. This wakes the sleeping server, executes the ingestion pipeline, and persists the latest articles before the morning study session."

---

## Category 2: Artificial Intelligence & Groq API

### Q4 (Intermediate): Why did you choose Groq as your primary AI provider over OpenAI or local Ollama?
**Model Answer:**  
"I chose Groq primarily for its Language Processing Unit (LPU) architecture, which delivers inference speeds between 300 to 800 tokens per second. For an interactive application that generates multi-paragraph technical explanations, 11-pillar topic deep dives, and streaming code snippets, low latency is critical to maintaining a responsive user experience. Additionally, Groq offers generous free-tier rate limits for frontier open-weights models like `openai/gpt-oss-120b` and `qwen/qwen3.8-27b`. However, to prevent vendor lock-in, I abstracted the AI layer behind a TypeScript `IAIProvider` interface, allowing any provider (OpenAI, Anthropic, Gemini, Ollama) to be swapped in with zero changes to business logic."

### Q5 (Advanced): How do you mitigate hallucinations when users ask about breaking current events?
**Model Answer:**  
"LLMs have fixed training cutoffs and inherently hallucinate when asked about post-cutoff events or precise benchmark numbers. In TechPulse AI, the chatbot uses a **Retrieval-Augmented Grounding Pipeline**:
1. When a user submits a message, `chatController.ts` runs a heuristic keyword scan for temporal signals (e.g. *'latest'*, *'benchmark'*, *'2025'*, *'new release'*).
2. If detected, the server calls `searchService.search()` using the Tavily AI search API (with HackerNews Algolia as a fallback) to retrieve verified real-world news articles.
3. The retrieved snippets and source URLs are injected into the LLM system prompt as verified context constraints.
4. The system prompt strictly prohibits speculation and mandates explicit source citations.
5. The assistant's citations are saved to MongoDB alongside the message, allowing the frontend to render clickable source pills for user verification."

---

## Category 3: Data Ingestion & Engineering

### Q6 (Intermediate): How does the duplicate detection algorithm work in the news pipeline?
**Model Answer:**  
"In `NewsIngestionService.ts`, every ingested article title and canonical URL are normalized by trimming whitespace and converting to lowercase. A deterministic **SHA-256 hash** is computed across `title|url`. Before invoking Groq for expensive AI analysis, the pipeline queries MongoDB for existing records matching either the `contentHash` or `originalArticleLink`. If a match is found, the item is skipped immediately. This ensures zero redundant articles in the feed and conserves external API rate limits."

---

## Category 4: Progressive Web Apps (PWA) & Mobile UX

### Q7 (Intermediate): How did you make the web app installable on an Android phone without an APK or Play Store?
**Model Answer:**  
"I implemented it as a Progressive Web App (PWA) using `vite-plugin-pwa` and Workbox. The application satisfies all browser installability criteria:
1. Served over secure HTTPS with a valid SSL certificate.
2. A valid Web App Manifest (`manifest.json`) defining `name`, `short_name`, `theme_color`, `background_color`, `display: "standalone"`, and 192x192 / 512x512 maskable PNG icons.
3. A registered Service Worker (`sw.js`) that precaches the application shell.
4. A custom install prompt component (`PWAInstallPrompt.tsx`) that intercepts the browser's `beforeinstallprompt` event and exposes an **Install App** button.
When tapped on Android Chrome, the browser triggers native home-screen installation. When opened from the home screen icon, the app runs in standalone mode without a browser URL bar."

---

## Category 5: Security & Performance

### Q8 (Advanced): How are user sessions and sensitive credentials secured?
**Model Answer:**  
"Security is implemented defensively across several layers:
1. **Secrets Isolation:** No API keys (Groq, Tavily, MongoDB) are hardcoded or committed to git. All credentials are git-ignored and configured via environment variables.
2. **Password Hashing:** Passwords are never stored in plaintext; they are salted and hashed using `bcryptjs` with a cost factor of 10 in Mongoose pre-save hooks.
3. **Stateless JWT Authentication:** Users authenticate via signed JSON Web Tokens (`jwt.sign`) using HMAC SHA-256 with a 7-day expiration. The token is transmitted via the standard `Authorization: Bearer <token>` header.
4. **Header Security & Rate Limiting:** Express uses `helmet` to enforce security headers and `express-rate-limit` with token bucket counters to prevent brute-force login attempts and API abuse."

---

## Category 6: Challenges & Retrospective

### Q9 (Advanced): What was the biggest technical challenge during development, and how did you resolve it?
**Model Answer:**  
"The biggest challenge was handling Groq's structured JSON output reliability and rate limits during batch news ingestion. Foundation models occasionally wrap JSON responses in markdown fences (` ```json `) or output conversational preamble, which breaks `JSON.parse()`. Furthermore, during rapid batch processing of 10+ candidate articles, API rate limits could cause ingestion to fail mid-stream.
To solve this:
1. I implemented regex-based output cleaning in `generateStructuredJson()` to strip code fences and whitespace.
2. I built an automatic model failover mechanism that retries failed completions on `qwen/qwen3.8-27b`.
3. I added a rule-based fallback synthesizer that extracts clean metadata if all AI attempts fail, ensuring the ingestion pipeline completes reliably without database crashes."
