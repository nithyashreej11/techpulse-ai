import Groq from 'groq-sdk';
import { ENV } from '../../config/env';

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

export class GroqProvider implements IAIProvider {
  private client: Groq;
  private primaryModel: string;
  private fallbackModel: string;

  constructor() {
    this.client = new Groq({ apiKey: ENV.GROQ_API_KEY });
    this.primaryModel = ENV.GROQ_MODEL;
    this.fallbackModel = ENV.GROQ_FALLBACK_MODEL;
  }

  async generateCompletion(prompt: string, systemPrompt: string = 'You are an expert software engineer and AI researcher.'): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: this.primaryModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 2048
      });
      return response.choices[0]?.message?.content || '';
    } catch (err: any) {
      console.warn(`[GroqProvider] Primary model ${this.primaryModel} failed, trying fallback ${this.fallbackModel}:`, err.message);
      const fallbackResponse = await this.client.chat.completions.create({
        model: this.fallbackModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 2048
      });
      return fallbackResponse.choices[0]?.message?.content || '';
    }
  }

  async generateStructuredJson<T>(prompt: string, systemPrompt: string): Promise<T> {
    const fullSystemPrompt = `${systemPrompt}\nYou must return ONLY valid raw JSON with no Markdown backticks, no code fence, and no extra preamble.`;
    const raw = await this.generateCompletion(prompt, fullSystemPrompt);
    try {
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      return JSON.parse(cleaned) as T;
    } catch (error) {
      console.error('[GroqProvider] JSON parse error on output:', raw);
      throw new Error(`Failed to parse Groq response as JSON: ${error}`);
    }
  }

  async generateNewsAnalysis(article: { title: string; content: string; source: string }): Promise<{
    summary: string;
    technicalExplanation: string;
    whyItMatters: string;
    careerRelevance: string;
    category: string;
    tags: string[];
    relevanceScore: number;
  }> {
    const prompt = `Analyze this technology development for an aspiring AI/ML and software engineer:
Title: ${article.title}
Source: ${article.source}
Content Snippet: ${article.content.slice(0, 1500)}

Return JSON with exact keys:
{
  "summary": "2-3 concise, high-impact paragraphs summarizing the news accurately",
  "technicalExplanation": "Deep technical explanation of the underlying architecture, mechanism, or algorithm",
  "whyItMatters": "Why this is significant for the tech industry and computer science",
  "careerRelevance": "Actionable takeaway for a CSE student (e.g., relevant skills to learn, interview relevance)",
  "category": "One of: Artificial Intelligence, Generative AI, LLMs, AI Agents, MCP Servers, Software Engineering, Programming Languages, Web Development, Cloud Computing, DevOps, Cybersecurity, System Design, Databases, Open-Source, Developer Tools, Technology Companies, Research Papers",
  "tags": ["tag1", "tag2", "tag3"],
  "relevanceScore": 85 (integer 0-100 based on importance to modern software/AI careers)
}`;

    const systemPrompt = 'You are a principal engineer and AI researcher. Analyze technology news with technical rigor, precision, and practical career context.';
    return this.generateStructuredJson(prompt, systemPrompt);
  }

  async generateChatResponse(
    messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
    searchContext?: string
  ): Promise<string> {
    const systemPrompt = `You are TechPulse AI, an advanced senior technical mentor, AI researcher, and software architect.
You assist a CSE (AI & ML) student with deep technical explanations, code snippets, architecture reviews, system design, and career guidance.
Guidelines:
1. Provide accurate, high-depth technical explanations with code snippets (TypeScript, Python, C++, SQL) when relevant.
2. If real-time search context is provided below, synthesize it accurately and explicitly cite the sources provided in the context.
3. If no search context is provided and the user asks about recent events after your knowledge cutoff, clearly state that this is based on general knowledge or retrieve search results.
4. Format all responses in clean GitHub-Flavored Markdown with code syntax highlighting, tables, and bullet points where helpful.

${searchContext ? `CURRENT RETRIEVAL CONTEXT:\n${searchContext}` : ''}`;

    const formattedMessages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content }))
    ];

    try {
      const response = await this.client.chat.completions.create({
        model: this.primaryModel,
        messages: formattedMessages,
        temperature: 0.5,
        max_tokens: 3000
      });
      return response.choices[0]?.message?.content || 'No response generated.';
    } catch (err: any) {
      console.warn(`[GroqProvider] Primary chat failed, falling back to ${this.fallbackModel}:`, err.message);
      const fallback = await this.client.chat.completions.create({
        model: this.fallbackModel,
        messages: formattedMessages,
        temperature: 0.5,
        max_tokens: 3000
      });
      return fallback.choices[0]?.message?.content || 'No response generated.';
    }
  }
}

// Export singleton instance of modular AI provider
export const aiProvider: IAIProvider = new GroqProvider();
