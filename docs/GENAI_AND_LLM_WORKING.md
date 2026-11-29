# Document 6: GenAI & LLM Working – TechPulse AI

## 1. Overview & Architecture of AI Integration
In TechPulse AI, GenAI is not a decorative overlay or a superficial prompt wrapper—it serves as the core intelligence engine across four mission-critical subsystems:
1. **News Intelligence & Synthesis:** Analyzing raw RSS articles, extracting technical mechanisms, scoring career relevance, and assigning categories.
2. **"What You Should Know Today" Executive Briefing:** Synthesizing daily top developments into actionable takeaways.
3. **Conversational Technical Mentor:** Answering complex engineering and AI questions with code snippets, architecture diagrams, and follow-up guidance.
4. **Current Events Search Grounding:** Performing real-time search retrieval before answering questions about breaking developments.

---

## 2. The Groq Provider Abstraction (`IAIProvider`)
To ensure maintainability and prevent vendor lock-in, all AI operations interact through an abstract interface:

```typescript
export interface IAIProvider {
  generateCompletion(prompt: string, systemPrompt?: string): Promise<string>;
  generateStructuredJson<T>(prompt: string, systemPrompt: string): Promise<T>;
  generateNewsAnalysis(article: { title: string; content: string; source: string }): Promise<{
    summary: string;
    technicalExplanation: string;
    whyItMatters: string;
    careerRelevance: string;
    category: string;
    tags: string[];
    relevanceScore: number;
  }>;
  generateChatResponse(
    messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
    searchContext?: string
  ): Promise<string>;
}
```

### Automatic Model Fallback Architecture:
The `GroqProvider` class initializes a primary model (`openai/gpt-oss-120b`) and a fallback model (`qwen/qwen3.8-27b`). If Groq returns a rate limit (HTTP 429) or service interruption on the primary model, the provider automatically catches the exception and reroutes the prompt to the fallback model with zero disruption to the end user:

```typescript
try {
  const response = await this.client.chat.completions.create({
    model: this.primaryModel,
    messages: formattedMessages,
    temperature: 0.3
  });
  return response.choices[0]?.message?.content || '';
} catch (err: any) {
  console.warn(`[GroqProvider] Primary failed, using fallback ${this.fallbackModel}:`, err.message);
  const fallback = await this.client.chat.completions.create({
    model: this.fallbackModel,
    messages: formattedMessages,
    temperature: 0.3
  });
  return fallback.choices[0]?.message?.content || '';
}
```

---

## 3. Structured News Analysis & Prompt Engineering
When new articles are ingested from arXiv or TechCrunch, `generateNewsAnalysis` executes with strict prompt constraints:

```text
SYSTEM PROMPT:
You are a principal engineer and AI researcher. Analyze technology news with technical rigor, precision, and practical career context. You must return ONLY valid raw JSON with no Markdown backticks, no code fence, and no extra preamble.

USER PROMPT:
Analyze this technology development for an aspiring AI/ML and software engineer:
Title: {article.title}
Source: {article.source}
Content Snippet: {article.content}

Return JSON with exact keys:
{
  "summary": "2-3 concise, high-impact paragraphs summarizing the news accurately",
  "technicalExplanation": "Deep technical explanation of the underlying architecture, mechanism, or algorithm",
  "whyItMatters": "Why this is significant for the tech industry and computer science",
  "careerRelevance": "Actionable takeaway for a CSE student (e.g., relevant skills to learn, interview relevance)",
  "category": "One of: Artificial Intelligence, Generative AI, LLMs, AI Agents, MCP Servers, Software Engineering, ...",
  "tags": ["tag1", "tag2", "tag3"],
  "relevanceScore": 85
}
```

### JSON Cleaning & Resilience:
LLMs often prepend ` ```json ` fences even when instructed not to. The `generateStructuredJson` helper cleans this defensively:
```typescript
const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
return JSON.parse(cleaned) as T;
```
If an unparseable response occurs (e.g. provider timeout), the ingestion pipeline falls back to rule-based summarization so that news ingestion never crashes.

---

## 4. Chatbot Working & Search-Grounded Retrieval
The chatbot implementation (`chatController.ts`) distinguishes between **general technical knowledge** (e.g., *"Explain binary search tree balancing"*) and **current/breaking events** (e.g., *"What is DeepSeek-R1's latest benchmark score?"*).

### 4.1 Current Query Detection
The controller checks for temporal and recency keywords:
```typescript
const currentEventKeywords = [
  'latest', 'current', 'recent', 'today', 'news', 'released', 'announcement',
  'breaking', '2024', '2025', '2026', 'update', 'version', 'who launched',
  'benchmark', 'funding', 'earnings', 'newest'
];
const needsSearch = currentEventKeywords.some((kw) => content.toLowerCase().includes(kw));
```

### 4.2 Retrieval Pipeline & Context Augmentation
When detected, `searchService.search(content, 3)` fetches real-world articles from Tavily AI (with HackerNews Algolia fallback). The retrieved snippets are formatted into an explicit context block:

```text
CURRENT RETRIEVAL CONTEXT:
[Source 1]: "DeepSeek-R1 Technical Report" (https://arxiv.org/abs/2501.12948)
Snippet: DeepSeek-R1 achieves 79.8% Pass@1 on AIME 2024 using pure reinforcement learning without supervised fine-tuning...
```

The system prompt strictly commands the model:
> *"If real-time search context is provided, synthesize it accurately and explicitly cite the sources provided in the context. Never pretend to have accessed current information when no retrieval was performed."*

The resulting assistant message saves the citations array directly to the MongoDB `ChatThread` document, allowing the client to render clickable source pills.

---

## 5. Token Usage & Rate Limit Management
- **Groq Free Tier Limits:** Groq enforces requests-per-minute (RPM) and tokens-per-minute (TPM) limits depending on the model.
- **In-Memory Rate Limiting (`aiRateLimiter`):** Limits each client IP to 20 AI requests per minute to prevent accidental quota exhaustion.
- **Context Window Truncation:** Chat history is sliding-window truncated to the 10 most recent messages, keeping context size predictable ($\sim 2,500$ tokens) while retaining conversation continuity.
