# Document 7: News Ingestion Pipeline – TechPulse AI

## 1. Pipeline Overview
The **News Ingestion Pipeline** is an automated extract-transform-load (ETL) and AI enrichment system running daily at **7:00 AM IST (01:30 AM UTC)**. It monitors academic archives, developer hubs, and corporate tech publications, deduplicates raw stories, runs structured Groq AI analysis, and persists clean, classified articles to MongoDB Atlas.

---

## 2. Ingestion Sources & Protocols

| Source | Category Target | Protocol / Endpoint | Extraction Details |
| :--- | :--- | :--- | :--- |
| **arXiv Computer Science** | Research Papers | Atom/RSS Feed (`http://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.LG+OR+cat:cs.CL&sortBy=submittedDate&sortOrder=descending&max_results=8`) | Peer-reviewed AI research preprints, abstracts, and authors |
| **Hugging Face Papers** | Generative AI / Open-Source | REST API (`https://huggingface.co/api/daily_papers`) | Trending open-weights models, codebases, and daily community papers |
| **Hacker News** | Software Engineering / Systems | Algolia REST API (`https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=10`) | High-scoring developer discussions, infrastructure retrospectives |
| **TechCrunch AI** | Artificial Intelligence | RSS 2.0 Feed (`https://techcrunch.com/category/artificial-intelligence/feed/`) | Industry funding rounds, major corporate releases, acquisitions |
| **The Verge AI** | Generative AI | RSS 2.0 Feed (`https://www.theverge.com/rss/ai-artificial-intelligence/index.xml`) | Consumer AI launches, safety regulations, hardware announcements |
| **MIT News AI** | Research & Breakthroughs | RSS 2.0 Feed (`https://news.mit.edu/rss/topic/artificial-intelligence2`) | Novel algorithmic discoveries and academic robotics |
| **DEV Community** | Developer Tools & Web Dev | RSS 2.0 Feed (`https://dev.to/feed/tag/ai`) | Hands-on engineering tutorials and framework adoption patterns |

---

## 3. End-to-End Workflow Diagram

```mermaid
flowchart TD
    Start([7:00 AM IST Cron / Manual Trigger]) --> FetchStage["Step 1: Multi-Source Fetch (Parallel)"]
    
    subgraph Sources ["Ingestion Sources"]
        arXiv["arXiv CS Feed"]
        HF["Hugging Face API"]
        HN["Hacker News API"]
        Feeds["TechCrunch / Verge RSS"]
    end
    
    FetchStage --> Sources
    Sources --> NormalizedList["Raw Items Normalized (Title, Link, Date, Snippet)"]
    
    NormalizedList --> Deduplication{"Step 2: Duplicate Detection"}
    Deduplication -->|Compute Hash| HashCalc["SHA-256(title.toLowerCase() + '|' + link.toLowerCase())"]
    HashCalc --> DBCheck{"Check MongoDB for contentHash or link"}
    DBCheck -->|Exists| Skip["Skip Duplicate (Increment duplicatesSkipped)"]
    DBCheck -->|New Article| AIEnrichment["Step 3: Groq AI Technical Analysis"]
    
    AIEnrichment --> TryAI{"Call aiProvider.generateNewsAnalysis()"}
    TryAI -->|Success| StructuredOutput["Parsed JSON: Summary, Tech Details, Why It Matters, Career Relevance, Score"]
    TryAI -->|Rate Limit / Fail| RuleFallback["Rule-Based Fallback Generator (Guaranteed Success)"]
    
    StructuredOutput --> Validate["Validate Category against 17 Allowed Domains"]
    RuleFallback --> Validate
    
    Validate --> DBSave["Step 4: Persist to MongoDB Atlas (Article.create)"]
    DBSave --> LimitCheck{"Run Limit Reached? (Default 10-12 articles)"}
    LimitCheck -->|No| Deduplication
    LimitCheck -->|Yes| Finish([Ingestion Complete - Update Stats])
```

---

## 4. Duplicate Detection Algorithm
To prevent duplicate stories from polluting the feed across runs:
1. Every candidate article generates a deterministic SHA-256 hash from its normalized title and link:
   ```typescript
   generateContentHash(title: string, link: string): string {
     const normalized = `${title.trim().toLowerCase()}|${link.trim().toLowerCase()}`;
     return crypto.createHash('sha256').update(normalized).digest('hex');
   }
   ```
2. Before invoking the AI provider, the pipeline queries MongoDB:
   ```typescript
   const existing = await Article.findOne({
     $or: [{ contentHash: hash }, { originalArticleLink: item.link }]
   });
   if (existing) {
     duplicatesSkipped++;
     continue;
   }
   ```
3. Because this check happens **before** calling Groq, redundant AI inference requests are eliminated, preserving token quotas.

---

## 5. Fail-Safe Error Handling & Resilience
In production, third-party RSS feeds frequently timeout, experience DNS glitches, or format XML irregularly.
1. **Per-Source Isolation:** Every feed fetch is wrapped in an individual `try/catch` block. If `techcrunch.com` fails, arXiv, Hugging Face, and Hacker News continue unhindered.
2. **Defensive AI Fallback:** If Groq's inference API experiences rate limits, the pipeline automatically falls back to an algorithmic rule-based synthesizer that extracts key terms from the snippet, ensuring that articles are still saved with complete schemas.
3. **Overlapping Execution Lock:** A boolean `isRunning` mutex in `cronService` ensures two ingestion tasks never run concurrently on the same server instance.
