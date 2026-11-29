# Document 1: Project Overview – TechPulse AI

## 1. Executive Summary
**TechPulse AI** is a production-grade, personal technology intelligence application and autonomous software engineering mentor engineered specifically for an aspiring Computer Science & Engineering (AI & ML) student.

In an era characterized by exponential advances in generative AI, weekly foundation model releases, and fast-evolving distributed systems protocols (e.g., Model Context Protocol / MCP), staying technically current without cognitive overload is one of the hardest challenges in software engineering. TechPulse AI solves this by autonomously collecting, deduplicating, analyzing, and synthesizing technology news, AI model releases, computer science curriculum modules, and verified Indian software engineering career opportunities into a single, mobile-installable Progressive Web Application (PWA).

---

## 2. Problem Statement & Motivation
Undergraduate computer science students and engineers face several distinct friction points:
1. **Information Fragmentation:** Breaking developments are scattered across arXiv, Hacker News, Hugging Face, corporate engineering blogs (Google DeepMind, OpenAI, Anthropic, Meta), and developer communities (DEV.to, GitHub).
2. **Superficial Hype vs. Deep Technical Substance:** Mainstream tech news reports marketing headlines without explaining the underlying algorithmic mechanisms, memory trade-offs, or career implications.
3. **Knowledge Retention Bottleneck:** Reading articles passively fails to produce durable mastery. Active recall (5–10 minute daily knowledge checks, quiz questions, and interview preparation) is required for long-term retention.
4. **Scattered Career Signals:** Tech jobs and internships in top tech hubs (Bengaluru, Hyderabad, and Remote) are obscured behind noisy third-party job aggregators with outdated or fabricated listings.
5. **Context-Free AI Assistants:** Standard commercial chatbots often lack real-time search grounding and hallucinate recent benchmarks or architectural specs without verified citation trails.

---

## 3. Core Pillars & Value Proposition

| Pillar | Technical Solution | Real-World Student Benefit |
| :--- | :--- | :--- |
| **Personal Dashboard** | "What You Should Know Today" AI executive briefing + real-time metrics | 60-second morning briefing on the most critical developments |
| **Daily Technology News** | Multi-source automated pipeline (arXiv, HF, HN, TechCrunch) with SHA-256 deduplication and Groq AI analysis | High-signal feed with technical breakdowns, "Why It Matters", and "Career Relevance" |
| **AI Model Tracker** | Factual registry tracking context windows, verified benchmarks (MMLU, HumanEval, MATH-500), and side-by-side comparison matrix | Zero hallucinated specs; instant side-by-side architectural and pricing comparison |
| **Technical Learning Hub** | Structured 11-pillar curriculum with Beginner, Intermediate, and Advanced explanation toggles | Complete depth on complex CS subjects (RAG, MCP, Distributed Caching, Transformers) |
| **5-Min Discovery** | "Discover Something New" daily lesson paired with a 3-question interactive quiz | Daily habit-forming mastery with instant feedback, streak tracking, and confetti |
| **GenAI Chatbot** | Groq-powered assistant (`openai/gpt-oss-120b`) with real-time Tavily search retrieval grounding | Explains complex code and system designs with verifiable source citations |
| **Company Intelligence** | Profiles of frontier tech firms (Google, OpenAI, Anthropic, NVIDIA, Meta) with engineering blogs and direct career links | Targeted company research for campus placements and off-campus drives |
| **Career Intelligence** | Filtered job opportunities prioritized for Bengaluru, Hyderabad, and Remote India | Official application links with eligibility and required skill matrices |
| **Personal Knowledge Management (PKM)** | Markdown note-taking with collection folders, article bookmarks, and learning analytics | A persistent personal second brain that evolves with your career |
| **Mobile PWA** | Web App Manifest, Service Worker caching (Workbox), standalone mode | Installable on Android Chrome and iOS Safari without app stores or APKs |

---

## 4. Target User & Persona
- **Primary Persona:** An undergraduate student pursuing a B.Tech in CSE (AI & ML).
- **Core Technical Foundation:** Python, Java, C, React, Node.js, Express, MongoDB, MySQL, SQLite, Streamlit, Git/GitHub.
- **Career Goals:** Software Development Engineer (SDE-1), AI/ML Engineer, GenAI Developer, Backend Engineer, Distributed Systems Engineer.
- **Geographic Focus:** Bengaluru, Hyderabad, and Remote India.

---

## 5. Scope & Boundary Conditions
- **Private Single-User Application:** Access is protected behind JWT authentication and secure bcrypt password hashing. Unauthenticated public users cannot inspect personal notes, bookmarks, or triggering controls.
- **Zero Hallucination Tolerance:** Benchmark scores and model specs are never fabricated. If an external API or model data point is unverified, it is omitted or flagged.
- **Resilient Fallback Architectures:** The system is engineered to function gracefully even when external third-party search quotas are exhausted, using rule-based algorithmic fallbacks.
