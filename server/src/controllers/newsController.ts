import { Request, Response } from 'express';
import { Article } from '../models/Article';
import { cronService } from '../services/scheduler/cronService';
import { ENV } from '../config/env';

export const getArticles = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, search, dateFrom, dateTo, page = '1', limit = '12', minRelevance } = req.query;

    const filter: any = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search) {
      filter.$text = { $search: search as string };
    }

    if (minRelevance) {
      filter.relevanceScore = { $gte: parseInt(minRelevance as string, 10) };
    }

    if (dateFrom || dateTo) {
      filter.originalPublicationDate = {};
      if (dateFrom) filter.originalPublicationDate.$gte = new Date(dateFrom as string);
      if (dateTo) filter.originalPublicationDate.$lte = new Date(dateTo as string);
    }

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 12;
    const skip = (pageNum - 1) * limitNum;

    const [articles, totalCount] = await Promise.all([
      Article.find(filter)
        .sort({ originalPublicationDate: -1, relevanceScore: -1 })
        .skip(skip)
        .limit(limitNum),
      Article.countDocuments(filter)
    ]);

    res.json({
      success: true,
      articles,
      pagination: {
        total: totalCount,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getArticleById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const article = await Article.findById(id);
    if (!article) {
      res.status(404).json({ success: false, message: 'Article not found.' });
      return;
    }
    res.json({ success: true, article });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const triggerIngestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const secret = req.headers['x-cron-secret'];
    const isWebhook = secret && secret === ENV.CRON_SECRET;
    const isAuth = (req as any).user;

    if (!isWebhook && !isAuth) {
      res.status(401).json({ success: false, message: 'Unauthorized. Provide authentication token or valid cron secret header.' });
      return;
    }

    console.log('[API] Triggering manual news ingestion pipeline...');
    const result = await cronService.runManualIngestion();
    res.json({ success: true, message: 'News ingestion completed successfully.', stats: result });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = [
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
    res.json({ success: true, categories });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
