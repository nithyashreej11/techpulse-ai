# Document 3: Tech Stack Explained – TechPulse AI

This document provides a comprehensive technical breakdown of every technology, runtime, library, and cloud service used in **TechPulse AI**. It explains the architectural rationale, alternatives considered, and trade-offs.

---

## 1. Frontend Technologies

### 1.1 React (v18.3)
- **What It Is:** A declarative, component-based JavaScript library for building interactive user interfaces.
- **Why Selected:** React's virtual DOM, declarative state-driven rendering, and vast ecosystem make it ideal for data-dense dashboards with real-time UI updates (e.g., streaming markdown, interactive quizzes, dynamic side-by-side matrices).
- **Role in TechPulse AI:** Drives all UI views, handles routing transitions, manages form inputs, and renders interactive state (quizzes, bookmark toggles, markdown rendering).
- **Alternatives Considered:**
  - *Vue.js:* Good simplicity, but smaller TypeScript ecosystem and fewer specialized GenAI UI libraries.
  - *Svelte / SolidJS:* Excellent compile-time performance, but less community adoption for PWA tooling.
- **Why React is Suitable:** Battle-tested, ubiquitous in industry (vital for the student's portfolio), and seamlessly integrates with Tailwind CSS and Vite.

### 1.2 TypeScript (v5.7)
- **What It Is:** A strongly typed superset of JavaScript that compiles to plain JavaScript.
- **Why Selected:** Prevents runtime errors by catching type mismatches at compile time, particularly across complex data models like 11-pillar learning topics, AI benchmarks, and chat citations.
- **Role in TechPulse AI:** Enforces strict types across frontend (`src/types/index.ts`) and backend (`src/models/`, `src/services/ai/aiProvider.ts`).
- **Alternatives Considered:** Plain JavaScript (unacceptable for production software engineering due to silent runtime failures).

### 1.3 Vite (v6.0)
- **What It Is:** A next-generation frontend build tool powered by native ES modules (ESM) and Rollup.
- **Why Selected:** Provides sub-100ms Hot Module Replacement (HMR) during development and highly optimized production tree-shaking.
- **Role in TechPulse AI:** Bundles frontend assets, compiles TypeScript and JSX, and manages PWA service worker generation via `vite-plugin-pwa`.
- **Alternatives Considered:**
  - *Create React App (Webpack):* Deprecated, slow build times (10x slower than Vite), bloated configurations.
  - *Next.js:* Excellent for SSR, but adds unnecessary server-rendering complexity for a private PWA that benefits from static edge deployment on Vercel.

### 1.4 Tailwind CSS (v3.4)
- **What It Is:** A utility-first CSS framework for rapid UI styling.
- **Why Selected:** Eliminates bloated custom CSS files, guarantees zero unused CSS in production builds, and enables a dark-mode theme designed for developers.
- **Role in TechPulse AI:** Styles cards, badges, modal dialogs, buttons, and responsive grid layouts.

### 1.5 Progressive Web App (PWA) & Workbox
- **What It Is:** Web technology that enhances standard web pages with native application capabilities (offline caching, standalone home-screen launch, service workers).
- **Why Selected:** Fulfills the user's requirement to access TechPulse AI directly from an Android or iOS home screen without app stores or APKs.
- **Role in TechPulse AI:** Handled by `vite-plugin-pwa` and Workbox:
  - `manifest.json`: Defines app icons, splash screen color (`#090d16`), standalone display mode, and name.
  - `sw.js`: Precaches core application shell and caches news and learning topics using `StaleWhileRevalidate` and `NetworkFirst` strategies.

---

## 2. Backend Technologies

### 2.1 Node.js (v22 LTS)
- **What It Is:** An open-source, cross-platform JavaScript runtime built on Chrome's V8 engine with asynchronous event-driven I/O.
- **Why Selected:** Exceptional concurrency handling for I/O-heavy operations (fetching RSS feeds, making HTTP requests to Groq and Tavily, querying MongoDB).
- **Role in TechPulse AI:** Executes the server runtime and background scheduled tasks.

### 2.2 Express.js (v4.21)
- **What It Is:** A minimalist, flexible web framework for Node.js.
- **Why Selected:** Robust middleware architecture (`cors`, `helmet`, `express-rate-limit`, JWT verification), unopinionated routing, and low overhead.
- **Role in TechPulse AI:** Mounts all REST API endpoints under `/api/*` and orchestrates request handling.
- **Alternatives Considered:** *Fastify* (faster raw throughput, but Express has a more mature ecosystem of rate limiters and testing tools for educational walkthroughs).

### 2.3 Mongoose & MongoDB Atlas
- **What It Is:** MongoDB is a cloud document database; Mongoose is an Object Data Modeling (ODM) library for Node.js.
- **Why Selected:** Technology news, model benchmarks, and learning curriculum topics possess rich, semi-structured schemas (nested arrays of benchmarks, quiz questions, citations). Document databases avoid relational join overhead for complex JSON payloads.
- **Role in TechPulse AI:** Persists users, articles, models, notes, chat threads, and progress metrics with compound text indexes for search.
- **Alternatives Considered:** *PostgreSQL:* Excellent for strict relational data, but requires multiple normalized tables with foreign keys to represent nested benchmarks, quiz questions, and interview answers.

---

## 3. Artificial Intelligence & Ingestion Services

### 3.1 Groq Cloud API
- **What It Is:** High-speed AI inference platform powered by Language Processing Units (LPUs).
- **Why Selected:**
  - **Inference Speed:** Delivers 300–800 tokens per second, making real-time chat and multi-paragraph news analysis feel instantaneous.
  - **Free Tier:** Generous free tier with no billing required.
  - **Models Used:** `openai/gpt-oss-120b` (primary high-capacity reasoning model) and `qwen/qwen3.8-27b` (fallback model).
- **Role in TechPulse AI:** Powers news summarization, technical explanation generation, chatbot conversations, and search synthesis.
- **Provider Abstraction:** Implemented behind an `IAIProvider` TypeScript interface (`src/services/ai/aiProvider.ts`), allowing OpenAI, Gemini, or Ollama to replace Groq in the future with zero changes to business logic.

### 3.2 Tavily AI Search API
- **What It Is:** A search engine designed specifically for autonomous AI agents and LLM retrieval.
- **Why Selected:** Returns clean, parsed web snippets optimized for context injection without messy HTML scraping.
- **Role in TechPulse AI:** Grounds chatbot queries about breaking, post-cutoff events in real-world facts with verified URL citations.

### 3.3 Node-Cron & GitHub Actions
- **What It Is:** `node-cron` executes scheduled tasks inside Node.js; GitHub Actions runs cloud workflows on GitHub infrastructure.
- **Why Selected:** Solves the challenge of sleeping free-tier servers. The GitHub Actions cron (`30 1 * * *` UTC / 7:00 AM IST) pings `/api/news/ingest` with an authenticated webhook secret `x-cron-secret`, waking the server and ensuring news is refreshed even if no browser tab is open.

---

## 4. Security & Quality Tooling
- **bcryptjs:** Salted password hashing (cost factor 10) preventing plaintext credential exposure.
- **jsonwebtoken (JWT):** Cryptographically signed tokens (HMAC SHA-256) for stateless authentication.
- **Helmet:** Sets secure HTTP response headers (X-Content-Type-Options, X-Frame-Options, Strict-Transport-Security).
- **express-rate-limit:** Protects against brute-force authentication attacks and AI API quota exhaustion.
- **Jest & Supertest:** Automated unit and integration testing suite for API routes, validation, and error handling.
