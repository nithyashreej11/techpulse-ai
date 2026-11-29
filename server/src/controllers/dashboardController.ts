import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Article } from '../models/Article';
import { ModelRelease } from '../models/ModelRelease';
import { LearningTopic } from '../models/LearningTopic';
import { DailyDiscovery } from '../models/DailyDiscovery';
import { UserProgress } from '../models/UserProgress';
import { Company } from '../models/Company';
import { aiProvider } from '../services/ai/aiProvider';

export const getDashboardData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    // Parallel fetch of latest data across collections
    const [
      topArticles,
      aiAnnouncements,
      researchPapers,
      newModels,
      companies,
      recommendationTopic,
      dailyDiscovery,
      progress
    ] = await Promise.all([
      Article.find().sort({ relevanceScore: -1, originalPublicationDate: -1 }).limit(6),
      Article.find({ category: { $in: ['Artificial Intelligence', 'Generative AI', 'LLMs', 'AI Agents'] } })
        .sort({ originalPublicationDate: -1 })
        .limit(4),
      Article.find({ category: 'Research Papers' }).sort({ originalPublicationDate: -1 }).limit(3),
      ModelRelease.find().sort({ releaseDate: -1 }).limit(4),
      Company.find().limit(3),
      LearningTopic.findOne({ orderIndex: 1 }),
      DailyDiscovery.findOne().sort({ targetDate: -1 }),
      userId ? UserProgress.findOne({ userId }).populate('bookmarkedArticles') : null
    ]);

    // Construct "What You Should Know Today" synthesis
    let whatYouShouldKnowToday = 'AI reasoning models are setting unprecedented state-of-the-art benchmarks in mathematics, competitive programming, and automated software engineering. Frontier models like DeepSeek-R1 and Claude 3.5 Sonnet emphasize low-cost test-time compute scaling and architectural optimizations like Multi-Head Latent Attention.';

    if (topArticles.length > 0) {
      const topHeadlines = topArticles.slice(0, 3).map((a) => a.headline).join('; ');
      whatYouShouldKnowToday = `Key developments today include: ${topHeadlines}. Focus on understanding core agentic protocols like MCP, latency-optimized inference, and vector retrieval pipelines for engineering interviews.`;
    }

    res.json({
      success: true,
      data: {
        whatYouShouldKnowToday,
        topArticles,
        aiAnnouncements,
        researchPapers,
        newModels,
        featuredCompanies: companies,
        dailyRecommendation: recommendationTopic,
        dailyDiscovery,
        learningProgress: {
          streakDays: progress?.streakDays || 1,
          completedTopicsCount: progress?.completedTopics?.length || 0,
          bookmarkedCount: progress?.bookmarkedArticles?.length || 0,
          completedDiscoveriesCount: progress?.completedDiscoveries?.length || 0
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
