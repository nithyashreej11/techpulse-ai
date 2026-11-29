import { Request, Response } from 'express';
import { DailyDiscovery } from '../models/DailyDiscovery';
import { UserProgress } from '../models/UserProgress';
import { AuthRequest } from '../middleware/auth';

export const getDailyDiscovery = async (req: Request, res: Response): Promise<void> => {
  try {
    const today = new Date().toISOString().split('T')[0];
    let discovery = await DailyDiscovery.findOne({ targetDate: today });

    if (!discovery) {
      // Fallback to most recent discovery
      discovery = await DailyDiscovery.findOne().sort({ targetDate: -1 });
    }

    if (!discovery) {
      res.status(404).json({ success: false, message: 'No discovery lesson available today.' });
      return;
    }

    res.json({ success: true, discovery });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const submitQuiz = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;
    const { answers } = req.body; // Array of selected option indices: [1, 0, 2]
    const userId = req.user?.userId;

    const discovery = await DailyDiscovery.findOne({ slug });
    if (!discovery) {
      res.status(404).json({ success: false, message: 'Discovery lesson not found.' });
      return;
    }

    if (!Array.isArray(answers)) {
      res.status(400).json({ success: false, message: 'Answers array is required.' });
      return;
    }

    let score = 0;
    const results = discovery.quizQuestions.map((q, idx) => {
      const selectedIndex = answers[idx];
      const isCorrect = selectedIndex === q.correctOptionIndex;
      if (isCorrect) score++;

      return {
        questionIndex: idx,
        question: q.question,
        selectedIndex,
        correctIndex: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation
      };
    });

    if (userId) {
      const progress = await UserProgress.findOne({ userId });
      if (progress) {
        if (!progress.completedDiscoveries.includes(slug)) {
          progress.completedDiscoveries.push(slug);
        }
        progress.quizScores.push({
          discoverySlug: slug,
          score,
          total: discovery.quizQuestions.length,
          date: new Date()
        });
        await progress.save();
      }
    }

    res.json({
      success: true,
      score,
      total: discovery.quizQuestions.length,
      percentage: Math.round((score / discovery.quizQuestions.length) * 100),
      results
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
