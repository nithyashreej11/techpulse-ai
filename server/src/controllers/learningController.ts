import { Request, Response } from 'express';
import { LearningTopic } from '../models/LearningTopic';
import { UserProgress } from '../models/UserProgress';
import { AuthRequest } from '../middleware/auth';

export const getTopics = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, search } = req.query;

    const filter: any = {};
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (search) {
      filter.$text = { $search: search as string };
    }

    const topics = await LearningTopic.find(filter)
      .select('slug title category subcategory definition orderIndex icon')
      .sort({ orderIndex: 1 });

    res.json({ success: true, topics });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTopicBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;
    const topic = await LearningTopic.findOne({ slug });
    if (!topic) {
      res.status(404).json({ success: false, message: 'Learning topic not found.' });
      return;
    }
    res.json({ success: true, topic });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const markTopicComplete = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const topic = await LearningTopic.findOne({ slug });
    if (!topic) {
      res.status(404).json({ success: false, message: 'Topic not found.' });
      return;
    }

    let progress = await UserProgress.findOne({ userId });
    if (!progress) {
      progress = await UserProgress.create({ userId, completedTopics: [slug] });
    } else {
      if (!progress.completedTopics.includes(slug)) {
        progress.completedTopics.push(slug);
        await progress.save();
      }
    }

    res.json({ success: true, message: 'Topic marked as completed.', completedTopics: progress.completedTopics });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
