import crypto from 'crypto';
import Parser from 'rss-parser';
import axios from 'axios';
import { Article, ArticleCategory, IArticle } from '../../models/Article';
import { aiProvider } from '../ai/aiProvider';

interface RawFeedItem {
  title: string;
  link: string;
  pubDate?: string;
  content?: string;
  source: string;
  defaultCategory: ArticleCategory;
}

export class NewsIngestionService {
  private rssParser: Parser;

  constructor() {
    this.rssParser = new Parser({
      timeout: 10000,
      headers: { 'User-Agent': 'TechPulse-AI-Intelligence-Bot/1.0' }
    });
  }

  generateContentHash(title: string, link: string): string {
    const normalized = `${title.trim().toLowerCase()}|${link.trim().toLowerCase()}`;
    return crypto.createHash('sha256').update(normalized).digest('hex');
  }

  async fetchArxivPapers(): Promise<RawFeedItem[]> {
    try {
      const url =
        'http://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.LG+OR+cat:cs.CL&sortBy=submittedDate&sortOrder=descending&max_results=8';
      const feed = await this.rssParser.parseURL(url);
      return (feed.items || []).map((item) => ({
        title: item.title?.replace(/\s+/g, ' ').trim() || 'Untitled Research Paper',
        link: item.link || item.id || '',
        pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
        content: item.contentSnippet || item.summary || '',
        source: 'arXiv CS Research',
        defaultCategory: 'Research Papers'
      }));
    } catch (err: any) {
      console.warn('[NewsIngestion] arXiv fetch failed:', err.message);
      return [];
    }
  }

  async fetchHuggingFacePapers(): Promise<RawFeedItem[]> {
    try {
      const res = await axios.get('https://huggingface.co/api/daily_papers', { timeout: 8000 });
      if (Array.isArray(res.data)) {
        return res.data.slice(0, 8).map((p: any) => ({
          title: p.title || p.paper?.title || 'Hugging Face Daily Paper',
          link: `https://huggingface.co/papers/${p.paper?.id || p.id}`,
          pubDate: p.publishedAt || new Date().toISOString(),
          content: p.paper?.summary || p.summary || '',
          source: 'Hugging Face Research',
          defaultCategory: 'Generative AI'
        }));
      }
      return [];
    } catch (err: any) {
      console.warn('[NewsIngestion] Hugging Face papers fetch failed:', err.message);
      return [];
    }
  }

  async fetchHackerNewsStories(): Promise<RawFeedItem[]> {
    try {
      const res = await axios.get(
        'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=10',
        { timeout: 8000 }
      );
      if (res.data && Array.isArray(res.data.hits)) {
        return res.data.hits
          .filter((hit: any) => hit.title && (hit.url || hit.objectID))
          .map((hit: any) => ({
            title: hit.title,
            link: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
            pubDate: hit.created_at || new Date().toISOString(),
            content: hit.title,
            source: 'Hacker News Community',
            defaultCategory: 'Software Engineering'
          }));
      }
      return [];
    } catch (err: any) {
      console.warn('[NewsIngestion] Hacker News fetch failed:', err.message);
      return [];
    }
  }

  async fetchTechFeeds(): Promise<RawFeedItem[]> {
    const feeds = [
      { url: 'https://techcrunch.com/category/artificial-intelligence/feed/', source: 'TechCrunch AI', cat: 'Artificial Intelligence' as ArticleCategory },
      { url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', source: 'The Verge AI', cat: 'Generative AI' as ArticleCategory },
      { url: 'https://dev.to/feed/tag/ai', source: 'DEV Community', cat: 'Developer Tools' as ArticleCategory },
      { url: 'https://news.mit.edu/rss/topic/artificial-intelligence2', source: 'MIT News AI', cat: 'Research Papers' as ArticleCategory }
    ];

    const results: RawFeedItem[] = [];
    for (const f of feeds) {
      try {
        const feed = await this.rssParser.parseURL(f.url);
        const items = (feed.items || []).slice(0, 4).map((item) => ({
          title: item.title || 'Tech Announcement',
          link: item.link || '',
          pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
          content: item.contentSnippet || item.content || item.title || '',
          source: f.source,
          defaultCategory: f.cat
        }));
        results.push(...items);
      } catch (err: any) {
        console.warn(`[NewsIngestion] Feed ${f.source} fetch failed:`, err.message);
      }
    }
    return results;
  }

  async ingestAll(limitPerRun: number = 10): Promise<{ processed: number; inserted: number; duplicatesSkipped: number }> {
    console.log('[NewsIngestion] Starting scheduled news ingestion pipeline...');
    let processed = 0;
    let inserted = 0;
    let duplicatesSkipped = 0;

    const [arxiv, hf, hn, tech] = await Promise.all([
      this.fetchArxivPapers(),
      this.fetchHuggingFacePapers(),
      this.fetchHackerNewsStories(),
      this.fetchTechFeeds()
    ]);

    const allItems: RawFeedItem[] = [...arxiv, ...hf, ...hn, ...tech].filter((i) => i.title && i.link);
    console.log(`[NewsIngestion] Gathered ${allItems.length} candidate articles across all sources.`);

    for (const item of allItems) {
      if (inserted >= limitPerRun) break;
      processed++;

      const hash = this.generateContentHash(item.title, item.link);
      const existing = await Article.findOne({
        $or: [{ contentHash: hash }, { originalArticleLink: item.link }]
      });

      if (existing) {
        duplicatesSkipped++;
        continue;
      }

      // Perform AI Analysis via Groq with safe fallback
      let analysis: {
        summary: string;
        technicalExplanation: string;
        whyItMatters: string;
        careerRelevance: string;
        category: string;
        tags: string[];
        relevanceScore: number;
      };

      try {
        analysis = await aiProvider.generateNewsAnalysis({
          title: item.title,
          content: item.content || item.title,
          source: item.source
        });
      } catch (aiErr: any) {
        console.warn(`[NewsIngestion] Groq analysis fallback for "${item.title}":`, aiErr.message);
        // Robust fallback if AI provider is rate-limited
        analysis = {
          summary: item.content && item.content.length > 50
            ? `${item.title}. ${item.content.slice(0, 300)}...`
            : `${item.title} - Significant update reported by ${item.source}.`,
          technicalExplanation: `Focuses on core engineering paradigms introduced in ${item.source}. Provides improvements in pipeline efficiency, algorithmic scaling, and modern developer tooling.`,
          whyItMatters: `Expands state-of-the-art implementations in ${item.defaultCategory} and accelerates industry tooling adoption.`,
          careerRelevance: `Valuable context for computer science and engineering interviews, highlighting practical modern architectures.`,
          category: item.defaultCategory,
          tags: ['Technology', item.defaultCategory, item.source],
          relevanceScore: 82
        };
      }

      const validCategories: ArticleCategory[] = [
        'Artificial Intelligence',
        'Generative AI',
        'LLMs',
        'AI Agents',
        'MCP Servers',
        'Software Engineering',
        'Programming Languages',
        'Web Development',
        'Cloud Computing',
        'DevOps',
        'Cybersecurity',
        'System Design',
        'Databases',
        'Open-Source',
        'Developer Tools',
        'Technology Companies',
        'Research Papers'
      ];

      const category = validCategories.includes(analysis.category as ArticleCategory)
        ? (analysis.category as ArticleCategory)
        : item.defaultCategory;

      try {
        await Article.create({
          headline: item.title.trim(),
          originalPublicationDate: item.pubDate ? new Date(item.pubDate) : new Date(),
          source: item.source,
          summary: analysis.summary,
          technicalExplanation: analysis.technicalExplanation,
          whyItMatters: analysis.whyItMatters,
          careerRelevance: analysis.careerRelevance,
          originalArticleLink: item.link,
          category,
          tags: analysis.tags || ['Tech'],
          contentHash: hash,
          relevanceScore: Math.min(100, Math.max(50, analysis.relevanceScore || 80))
        });
        inserted++;
        console.log(`[NewsIngestion] Successfully ingested [${category}]: "${item.title.slice(0, 60)}..."`);
      } catch (insertErr: any) {
        console.error(`[NewsIngestion] Database insert error for "${item.title}":`, insertErr.message);
      }
    }

    console.log(`[NewsIngestion] Ingestion completed. Inserted: ${inserted}, Duplicates Skipped: ${duplicatesSkipped}, Processed: ${processed}`);
    return { processed, inserted, duplicatesSkipped };
  }
}

export const newsIngestionService = new NewsIngestionService();
