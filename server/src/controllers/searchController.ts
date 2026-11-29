import { Request, Response } from 'express';
import { Article } from '../models/Article';
import { ModelRelease } from '../models/ModelRelease';
import { LearningTopic } from '../models/LearningTopic';
import { Company } from '../models/Company';
import { JobOpportunity } from '../models/JobOpportunity';
import { aiProvider } from '../services/ai/aiProvider';

export const globalSearch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q } = req.query;
    if (!q || !(q as string).trim()) {
      res.status(400).json({ success: false, message: 'Search query string q is required.' });
      return;
    }

    const query = (q as string).trim();
    const regex = new RegExp(query, 'i');

    const [articles, models, topics, companies, jobs] = await Promise.all([
      Article.find({
        $or: [{ headline: regex }, { summary: regex }, { tags: regex }]
      })
        .limit(5)
        .select('headline summary originalPublicationDate source originalArticleLink category'),
      ModelRelease.find({
        $or: [{ name: regex }, { developer: regex }, { capabilities: regex }]
      })
        .limit(4)
        .select('name developer releaseDate contextWindow license benchmarks'),
      LearningTopic.find({
        $or: [{ title: regex }, { definition: regex }, { category: regex }]
      })
        .limit(4)
        .select('slug title category subcategory definition'),
      Company.find({
        $or: [{ name: regex }, { overview: regex }, { engineeringAreas: regex }]
      })
        .limit(3)
        .select('name slug overview headquarters products'),
      JobOpportunity.find({
        $or: [{ company: regex }, { title: regex }, { requiredSkills: regex }]
      })
        .limit(4)
        .select('company title location experienceLevel requiredSkills officialApplicationLink')
    ]);

    const totalResults = articles.length + models.length + topics.length + companies.length + jobs.length;

    res.json({
      success: true,
      query,
      totalResults,
      results: {
        articles,
        models,
        topics,
        companies,
        jobs
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const synthesizeSearch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { query, contextSummary } = req.body;
    if (!query) {
      res.status(400).json({ success: false, message: 'Query is required for AI synthesis.' });
      return;
    }

    const prompt = `Synthesize a concise, high-impact technical intelligence summary for this search query: "${query}".
Search Context Retrieved:
${contextSummary || 'No direct local items, provide synthesized state-of-the-art overview.'}

Explain:
1. Core definition and relevance in 2025/2026.
2. Architecture / Technical mechanism.
3. Industry adoption and career impact.`;

    const systemPrompt = 'You are TechPulse AI search intelligence engine. Provide crisp, high-density technical analysis.';
    const synthesis = await aiProvider.generateCompletion(prompt, systemPrompt);

    res.json({ success: true, query, synthesis });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
