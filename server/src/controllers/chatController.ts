import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ChatThread, IChatMessage } from '../models/ChatThread';
import { aiProvider } from '../services/ai/aiProvider';
import { searchService, SearchResult } from '../services/search/searchService';
import { ENV } from '../config/env';

export const getThreads = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { search } = req.query;

    const filter: any = { userId };
    if (search) {
      filter.$text = { $search: search as string };
    }

    const threads = await ChatThread.find(filter)
      .select('title isPinned modelUsed createdAt updatedAt')
      .sort({ updatedAt: -1 });

    res.json({ success: true, threads });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createThread = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { title } = req.body;

    const thread = await ChatThread.create({
      userId,
      title: title || 'New Conversation',
      messages: [],
      modelUsed: ENV.GROQ_MODEL
    });

    res.status(201).json({ success: true, thread });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getThreadById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const thread = await ChatThread.findOne({ _id: id, userId });
    if (!thread) {
      res.status(404).json({ success: false, message: 'Chat thread not found.' });
      return;
    }

    res.json({ success: true, thread });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user?.userId;

    if (!content || !content.trim()) {
      res.status(400).json({ success: false, message: 'Message content is required.' });
      return;
    }

    const thread = await ChatThread.findOne({ _id: id, userId });
    if (!thread) {
      res.status(404).json({ success: false, message: 'Chat thread not found.' });
      return;
    }

    // 1. Detect if the user query is asking about breaking / current tech information
    const currentEventKeywords = [
      'latest', 'current', 'recent', 'today', 'news', 'released', 'announcement',
      'breaking', '2024', '2025', '2026', 'update', 'version', 'who launched',
      'benchmark', 'funding', 'earnings', 'newest'
    ];
    const needsSearch = currentEventKeywords.some((kw) => content.toLowerCase().includes(kw));

    let citations: { title: string; url: string; snippet?: string }[] = [];
    let searchContext = '';

    if (needsSearch) {
      console.log(`[ChatController] Current query detected ("${content.slice(0, 40)}..."). Triggering real-time search retrieval...`);
      const searchResults: SearchResult[] = await searchService.search(content, 3);
      if (searchResults.length > 0) {
        citations = searchResults.map((r) => ({
          title: r.title,
          url: r.url,
          snippet: r.content.slice(0, 200)
        }));
        searchContext = searchResults
          .map((r, i) => `[Source ${i + 1}]: "${r.title}" (${r.url})\nSnippet: ${r.content}`)
          .join('\n\n');
      }
    }

    // 2. Prepare message history context
    const userMessage: IChatMessage = {
      role: 'user',
      content,
      timestamp: new Date()
    };
    thread.messages.push(userMessage);

    // Keep last 10 messages for conversational context
    const recentMessages = thread.messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content
    }));

    // 3. Generate completion from Groq AI provider
    const assistantReply = await aiProvider.generateChatResponse(recentMessages, searchContext);

    // 4. Record assistant message with citations
    const assistantMessage: IChatMessage = {
      role: 'assistant',
      content: assistantReply,
      citations: citations.length > 0 ? citations : undefined,
      timestamp: new Date()
    };
    thread.messages.push(assistantMessage);

    // If it was the first message, automatically title the thread
    if (thread.messages.length === 2 && thread.title === 'New Conversation') {
      thread.title = content.slice(0, 40) + (content.length > 40 ? '...' : '');
    }

    await thread.save();

    res.json({
      success: true,
      message: assistantMessage,
      citations: assistantMessage.citations || []
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteThread = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const result = await ChatThread.deleteOne({ _id: id, userId });
    if (result.deletedCount === 0) {
      res.status(404).json({ success: false, message: 'Chat thread not found.' });
      return;
    }

    res.json({ success: true, message: 'Conversation thread deleted.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
