# TechPulse AI 🚀

> **Personal GenAI-Powered Technology Intelligence Application & Engineering Mentor**

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-v22.14-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-v18.3-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-v5.7-blue.svg)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas_M0-emerald.svg)](https://www.mongodb.com/cloud/atlas)
[![AI Engine](https://img.shields.io/badge/AI_Inference-Groq_LPU-orange.svg)](https://groq.com/)
[![PWA](https://img.shields.io/badge/PWA-Installable-purple.svg)](https://web.dev/progressive-web-apps/)

TechPulse AI is an autonomous, private, full-stack Progressive Web Application (PWA) designed to provide real-time technology intelligence, AI foundation model tracking, structured 11-pillar curriculum learning, daily 5–10 minute mastery with interactive knowledge checks, Groq-powered technical mentorship, and verified Indian software engineering career intelligence.

---

## 🌟 Key Application Modules

- **Module A: Personal Dashboard:** Features a daily *"What You Should Know Today"* AI executive brief, breaking tech developments, active learning streaks, and quick-resume bookmarks.
- **Module B: Daily Technology News:** Automated multi-source news pipeline (arXiv, Hugging Face, Hacker News, TechCrunch) with cryptographic SHA-256 deduplication and deep Groq AI analysis (Summary, Technical Mechanism, Why It Matters, Career Relevance).
- **Module C: AI Model Tracker:** Factual specifications registry covering OpenAI, DeepMind, Anthropic, Meta, DeepSeek, Mistral, and Qwen with verified benchmarks (MMLU, HumanEval, MATH-500), context windows, token pricing, and side-by-side comparison matrix.
- **Module D: Technical Learning Hub:** 11-pillar computer science and AI curriculum (RAG, MCP, Distributed Caching, Transformers) featuring togglable **Beginner**, **Intermediate**, and **Advanced** explanation depths, Mermaid diagrams, and interview model answers.
- **Module E: Daily 5–10 Minute Discovery:** Daily *"Discover Something New"* lesson paired with an interactive 3-question knowledge check quiz with instant feedback, confetti celebrations, and streak tracking.
- **Module F: GenAI Chatbot:** Real-time conversational assistant powered by Groq (`openai/gpt-oss-120b` and `qwen/qwen3.8-27b`) with Tavily search retrieval grounding and clickable source citations.
- **Module G: Company Intelligence:** Detailed profiles of frontier tech labs (Google DeepMind, OpenAI, Anthropic, NVIDIA, Meta) tracking engineering areas, AI initiatives, and direct engineering blog links.
- **Module H: Career Intelligence:** Verified software engineering, AI/ML, and graduate opportunities focused on Bengaluru, Hyderabad, and Remote India with official application portal links.
- **Module I: Global Search:** Multi-collection search querying across news, models, curriculum topics, companies, and jobs with an on-demand AI Synthesis overview.
- **Module J: Personal Knowledge Management (PKM):** Personal Markdown note-taking with collection folders, article bookmarks, and visual learning progress analytics.
- **Mobile PWA Experience:** Native home-screen installability on Android Chrome and iOS Safari with standalone fullscreen display and offline service worker caching.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    Client["PWA Client (React + Vite + TS + Tailwind)"] <--> SW["Service Worker (Workbox Cache)"]
    Client <-->|HTTPS REST| Router["Express REST API (/api/*)"]
    Router --> Security["Security (Helmet, RateLimit, JWT Auth)"]
    Security --> Controllers["Controller Layer"]
    Controllers --> Services["Business Logic Services"]
    
    Services --> DB[("MongoDB Atlas Cloud DB")]
    Services --> Groq["Groq Cloud API (LPU Inference)"]
    Services --> Tavily["Tavily AI Search Grounding"]
    Services --> Sources["External Feeds (arXiv, HF, HN, TechCrunch)"]
    
    Cron["GitHub Actions (7:00 AM IST)"] -->|POST /api/news/ingest| Router
```

---

## 📁 Repository Structure

```text
techpulse-ai/
├── client/                      # React 18 + Vite + TypeScript + Tailwind + PWA
│   ├── public/                  # Manifest, PWA icons, favicon
│   ├── src/                     # Contexts, components, pages, services, types
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.ts           # Vite + VitePWA plugin
├── server/                      # Node.js + Express + TypeScript + Mongoose
│   ├── src/
│   │   ├── config/              # MongoDB connection & env loader
│   │   ├── controllers/         # REST API request handlers
│   │   ├── middleware/          # JWT auth, rate limiters, error handling
│   │   ├── models/              # Mongoose schemas & compound text indexes
│   │   ├── routes/              # Express API endpoints
│   │   └── services/            # Groq AI provider, news ingestion, search, scheduler
│   └── package.json
├── docs/                        # Complete 12 Mandatory Documentation Files
│   ├── PROJECT_OVERVIEW.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── TECH_STACK_EXPLAINED.md
│   ├── FRONTEND_DEEP_DIVE.md
│   ├── BACKEND_DEEP_DIVE.md
│   ├── GENAI_AND_LLM_WORKING.md
│   ├── NEWS_INGESTION_PIPELINE.md
│   ├── DATABASE_SCHEMA.md
│   ├── DEPLOYMENT_GUIDE.md
│   ├── COMPLETE_PROJECT_WALKTHROUGH.md
│   ├── INTERVIEW_PREPARATION.md
│   └── PROJECT_SETUP_AND_OPERATIONS.md
├── .github/workflows/
│   ├── daily-ingestion.yml      # 7:00 AM IST news refresh workflow
│   └── ci.yml                   # Automated build & test pipeline
├── package.json                 # Monorepo script orchestrator
└── README.md
```

---

## 📖 Complete Documentation Index

All architectural and engineering details are documented in the [`/docs`](./docs) folder:

| Document | Purpose |
| :--- | :--- |
| [**1. PROJECT_OVERVIEW.md**](./docs/PROJECT_OVERVIEW.md) | Vision, problem statement, core value proposition, and user persona |
| [**2. SYSTEM_ARCHITECTURE.md**](./docs/SYSTEM_ARCHITECTURE.md) | Detailed architecture, component interaction, and Mermaid diagrams |
| [**3. TECH_STACK_EXPLAINED.md**](./docs/TECH_STACK_EXPLAINED.md) | Technical justification and alternatives for all chosen technologies |
| [**4. FRONTEND_DEEP_DIVE.md**](./docs/FRONTEND_DEEP_DIVE.md) | React components, routing, global state, and PWA service workers |
| [**5. BACKEND_DEEP_DIVE.md**](./docs/BACKEND_DEEP_DIVE.md) | Express server lifecycle, middleware pipeline, and background jobs |
| [**6. GENAI_AND_LLM_WORKING.md**](./docs/GENAI_AND_LLM_WORKING.md) | Groq LPU integration, prompt engineering, and search grounding |
| [**7. NEWS_INGESTION_PIPELINE.md**](./docs/NEWS_INGESTION_PIPELINE.md) | Multi-source ingestion, SHA-256 deduplication, and failure fallbacks |
| [**8. DATABASE_SCHEMA.md**](./docs/DATABASE_SCHEMA.md) | MongoDB Atlas schemas, relationships, fields, and compound indexes |
| [**9. DEPLOYMENT_GUIDE.md**](./docs/DEPLOYMENT_GUIDE.md) | Step-by-step Vercel, Render, GitHub Actions, and mobile PWA installation |
| [**10. COMPLETE_PROJECT_WALKTHROUGH.md**](./docs/COMPLETE_PROJECT_WALKTHROUGH.md) | 10-step mechanical trace mapping user clicks to exact functions and lines |
| [**11. INTERVIEW_PREPARATION.md**](./docs/INTERVIEW_PREPARATION.md) | Questions & model answers for software engineering and AI/ML interviews |
| [**12. PROJECT_SETUP_AND_OPERATIONS.md**](./docs/PROJECT_SETUP_AND_OPERATIONS.md) | How to run locally, test, inspect logs, and rotate secrets |

---

## 🚀 Quick Start Guide

### 1. Clone & Install
```bash
git clone https://github.com/nithyashreej11/techpulse-ai.git
cd techpulse-ai
npm install
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment
Copy `server/.env.example` to `server/.env` and supply your credentials:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/techpulse?retryWrites=true&w=majority
GROQ_API_KEY=gsk_...
JWT_SECRET=your_jwt_secret_here
TAVILY_API_KEY=tvly-...
CRON_SECRET=techpulse_secure_cron_webhook_key_2026
```

### 3. Run Locally
```bash
# Concurrently starts backend on :5001 and Vite client on :5173:
npm run dev
```

Log in with default admin credentials:
- **Email:** `admin@techpulse.ai`
- **Password:** `TechPulse2026!`

---

## 📱 Mobile PWA Installation
1. Open the deployed application URL in **Google Chrome** on Android or **Safari** on iOS.
2. Log in with your admin credentials.
3. Tap **"Install App"** or select **"Add to Home Screen"**.
4. Launch TechPulse AI directly from your phone's home screen in standalone fullscreen mode.

---

## 📄 License
This project is open-source under the [MIT License](LICENSE).
Author: **Nithyashree J** (CSE AI & ML).
