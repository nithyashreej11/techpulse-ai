import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

interface BookmarkContextType {
  bookmarkedIds: Set<string>;
  savedTopicSlugs: Set<string>;
  streakDays: number;
  toggleArticleBookmark: (articleId: string) => Promise<boolean>;
  toggleTopicSave: (slug: string) => Promise<boolean>;
  refreshProgress: () => Promise<void>;
}

const BookmarkContext = createContext<BookmarkContextType | undefined>(undefined);

export const BookmarkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [savedTopicSlugs, setSavedTopicSlugs] = useState<Set<string>>(new Set());
  const [streakDays, setStreakDays] = useState<number>(1);

  const refreshProgress = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/pkm/progress');
      if (res.data.success && res.data.progress) {
        const p = res.data.progress;
        setStreakDays(p.streakDays || 1);
        const articleIds = new Set<string>((p.bookmarkedArticles || []).map((a: any) => a._id || a));
        setBookmarkedIds(articleIds);
        const topicSlugs = new Set<string>((p.savedTopics || []).map((t: any) => t.slug || t));
        setSavedTopicSlugs(topicSlugs);
      }
    } catch (err) {
      console.warn('[BookmarkContext] Failed to load progress:', err);
    }
  };

  useEffect(() => {
    refreshProgress();
  }, [isAuthenticated]);

  const toggleArticleBookmark = async (articleId: string): Promise<boolean> => {
    try {
      const res = await api.post(`/pkm/bookmarks/article/${articleId}`);
      if (res.data.success) {
        const next = new Set(bookmarkedIds);
        if (res.data.bookmarked) {
          next.add(articleId);
        } else {
          next.delete(articleId);
        }
        setBookmarkedIds(next);
        return res.data.bookmarked;
      }
    } catch (err) {
      console.error('[BookmarkContext] Error toggling article bookmark:', err);
    }
    return false;
  };

  const toggleTopicSave = async (slug: string): Promise<boolean> => {
    try {
      const res = await api.post(`/pkm/bookmarks/topic/${slug}`);
      if (res.data.success) {
        const next = new Set(savedTopicSlugs);
        if (res.data.saved) {
          next.add(slug);
        } else {
          next.delete(slug);
        }
        setSavedTopicSlugs(next);
        return res.data.saved;
      }
    } catch (err) {
      console.error('[BookmarkContext] Error toggling topic save:', err);
    }
    return false;
  };

  return (
    <BookmarkContext.Provider
      value={{
        bookmarkedIds,
        savedTopicSlugs,
        streakDays,
        toggleArticleBookmark,
        toggleTopicSave,
        refreshProgress
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
};

export const useBookmarks = () => {
  const context = useContext(BookmarkContext);
  if (!context) throw new Error('useBookmarks must be used within BookmarkProvider');
  return context;
};
