import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UserProgress } from '../models/UserProgress';
import { Note } from '../models/Note';
import { Article } from '../models/Article';
import { ModelRelease } from '../models/ModelRelease';
import { LearningTopic } from '../models/LearningTopic';

export const getProgress = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    let progress = await UserProgress.findOne({ userId })
      .populate('bookmarkedArticles')
      .populate('savedModels');

    if (!progress) {
      progress = await UserProgress.create({ userId });
    }

    const savedTopicsData = await LearningTopic.find({ slug: { $in: progress.savedTopics || [] } });

    res.json({
      success: true,
      progress: {
        streakDays: progress.streakDays,
        lastActiveDate: progress.lastActiveDate,
        completedTopics: progress.completedTopics,
        completedDiscoveries: progress.completedDiscoveries,
        bookmarkedArticles: progress.bookmarkedArticles,
        savedModels: progress.savedModels,
        savedTopics: savedTopicsData,
        quizScores: progress.quizScores
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleBookmarkArticle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { articleId } = req.params;

    let progress = await UserProgress.findOne({ userId });
    if (!progress) {
      progress = await UserProgress.create({ userId });
    }

    const index = (progress.bookmarkedArticles as any[]).findIndex((id) => id.toString() === articleId);
    let bookmarked = false;

    if (index >= 0) {
      progress.bookmarkedArticles.splice(index, 1);
      bookmarked = false;
    } else {
      progress.bookmarkedArticles.push(articleId as any);
      bookmarked = true;
    }

    await progress.save();
    res.json({ success: true, bookmarked, message: bookmarked ? 'Article bookmarked' : 'Bookmark removed' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleSaveTopic = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { slug } = req.params;

    let progress = await UserProgress.findOne({ userId });
    if (!progress) {
      progress = await UserProgress.create({ userId });
    }

    const index = progress.savedTopics.indexOf(slug);
    let saved = false;

    if (index >= 0) {
      progress.savedTopics.splice(index, 1);
      saved = false;
    } else {
      progress.savedTopics.push(slug);
      saved = true;
    }

    await progress.save();
    res.json({ success: true, saved, message: saved ? 'Topic saved' : 'Topic removed from saved' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Notes CRUD
export const getNotes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { collectionName } = req.query;

    const filter: any = { userId };
    if (collectionName) {
      filter.collectionName = collectionName;
    }

    const notes = await Note.find(filter).sort({ isPinned: -1, updatedAt: -1 });
    res.json({ success: true, notes });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { title, content, collectionName, tags, linkedArticleId, linkedTopicSlug, isPinned } = req.body;

    if (!title || !content) {
      res.status(400).json({ success: false, message: 'Title and content are required.' });
      return;
    }

    const note = await Note.create({
      userId,
      title,
      content,
      collectionName: collectionName || 'General Notes',
      tags: tags || [],
      linkedArticleId: linkedArticleId || undefined,
      linkedTopicSlug: linkedTopicSlug || undefined,
      isPinned: !!isPinned
    });

    res.status(201).json({ success: true, note });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { title, content, collectionName, tags, isPinned } = req.body;

    const note = await Note.findOne({ _id: id, userId });
    if (!note) {
      res.status(404).json({ success: false, message: 'Note not found.' });
      return;
    }

    if (title) note.title = title;
    if (content) note.content = content;
    if (collectionName) note.collectionName = collectionName;
    if (tags) note.tags = tags;
    if (typeof isPinned === 'boolean') note.isPinned = isPinned;

    await note.save();
    res.json({ success: true, note });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    const result = await Note.deleteOne({ _id: id, userId });
    if (result.deletedCount === 0) {
      res.status(404).json({ success: false, message: 'Note not found.' });
      return;
    }

    res.json({ success: true, message: 'Note deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
