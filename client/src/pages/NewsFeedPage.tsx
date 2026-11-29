import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useBookmarks } from '../context/BookmarkContext';
import { Article } from '../types';
import {
  Search,
  Filter,
  Bookmark,
  ExternalLink,
  Calendar,
  X,
  Share2,
  Check,
  RotateCw,
  Sparkles
} from 'lucide-react';

export const NewsFeedPage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const { bookmarkedIds, toggleArticleBookmark } = useBookmarks();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/news/categories');
        if (res.data.success) {
          setCategories(['All', ...res.data.categories]);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.get('/news', { params });
      if (res.data.success) {
        setArticles(res.data.articles || []);
      }
    } catch (err) {
      console.error('Error fetching articles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchArticles();
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await api.post('/news/ingest');
      await fetchArticles();
    } catch (err) {
      console.error('Refresh error:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleShare = (link: string) => {
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header with Title & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Daily Technology News Feed
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            Automated intelligence pipeline covering Frontier AI, Systems, Cloud, and Engineering breakthroughs.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all"
        >
          <RotateCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
          <span>{isRefreshing ? 'Ingesting Latest...' : 'Ingest News Now'}</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        {/* Search input */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search keywords, architectures, algorithms, or tools..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-24 py-2.5 text-xs md:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-lg transition-colors"
          >
            Search
          </button>
        </form>

        {/* Category Horizontal Filter Chips (Touch Friendly) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles Feed Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      ) : articles.length === 0 ? (
        <div className="glass-panel text-center py-12 rounded-2xl border border-slate-800">
          <p className="text-sm text-slate-300">No articles found matching this filter.</p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-3 text-xs text-indigo-400 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((article) => {
            const isBookmarked = bookmarkedIds.has(article._id);
            return (
              <div
                key={article._id}
                className="glass-panel glass-panel-hover rounded-2xl p-5 border border-slate-800 flex flex-col justify-between cursor-pointer"
                onClick={() => setSelectedArticle(article)}
              >
                <div>
                  {/* Category and Bookmark */}
                  <div className="flex items-center justify-between gap-2 text-xs mb-3">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono bg-indigo-950/80 text-indigo-300 border border-indigo-800">
                      {article.category}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleArticleBookmark(article._id);
                      }}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isBookmarked ? 'text-amber-400 bg-amber-400/10' : 'text-slate-500 hover:text-slate-300'
                      }`}
                      title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Article'}
                    >
                      <Bookmark size={15} className={isBookmarked ? 'fill-amber-400' : ''} />
                    </button>
                  </div>

                  <h3 className="font-bold text-base text-slate-100 hover:text-indigo-300 transition-colors line-clamp-2 leading-snug">
                    {article.headline}
                  </h3>

                  <p className="text-xs text-slate-400 mt-2.5 line-clamp-3 leading-relaxed">
                    {article.summary}
                  </p>

                  {/* Why It Matters Callout */}
                  <div className="mt-3.5 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80">
                    <span className="text-[11px] font-semibold text-indigo-400">Why It Matters: </span>
                    <p className="text-xs text-slate-300 line-clamp-2 mt-0.5 leading-snug">
                      {article.whyItMatters}
                    </p>
                  </div>

                  {/* Career Relevance Callout */}
                  <div className="mt-2 p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-900/30">
                    <span className="text-[11px] font-semibold text-emerald-400">Career Relevance: </span>
                    <p className="text-xs text-slate-300 line-clamp-2 mt-0.5 leading-snug">
                      {article.careerRelevance}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span className="truncate max-w-[140px] font-medium text-slate-400">{article.source}</span>
                  <span className="text-[11px] font-mono">
                    {new Date(article.originalPublicationDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detailed Technical Article Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="glass-panel w-full max-w-2xl max-h-[85vh] rounded-3xl p-6 overflow-y-auto border border-slate-700 bg-slate-900/95 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <span className="px-2.5 py-1 rounded-md text-xs font-mono bg-indigo-950 text-indigo-300 border border-indigo-800">
                {selectedArticle.category}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleShare(selectedArticle.originalArticleLink)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  title="Copy link"
                >
                  {copiedLink ? <Check size={16} className="text-emerald-400" /> : <Share2 size={16} />}
                </button>
                <button
                  onClick={() => toggleArticleBookmark(selectedArticle._id)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    bookmarkedIds.has(selectedArticle._id)
                      ? 'text-amber-400 bg-amber-400/10'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                  title="Bookmark"
                >
                  <Bookmark
                    size={16}
                    className={bookmarkedIds.has(selectedArticle._id) ? 'fill-amber-400' : ''}
                  />
                </button>
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white leading-snug">
                {selectedArticle.headline}
              </h2>
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-2 font-mono">
                <span>{selectedArticle.source}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  <span>{new Date(selectedArticle.originalPublicationDate).toLocaleDateString()}</span>
                </span>
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-2">
              <h4 className="text-xs font-mono uppercase text-indigo-400 font-semibold tracking-wider">
                Summary
              </h4>
              <p className="text-sm text-slate-200 leading-relaxed">{selectedArticle.summary}</p>
            </div>

            {/* Technical Explanation */}
            <div className="space-y-2 p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
              <h4 className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider flex items-center gap-1.5">
                <Sparkles size={14} />
                <span>Deep Technical Explanation</span>
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed">
                {selectedArticle.technicalExplanation}
              </p>
            </div>

            {/* Why It Matters & Career Relevance */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-indigo-950/30 border border-indigo-900/40">
                <h4 className="text-xs font-semibold text-indigo-300 mb-1">Why It Matters</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{selectedArticle.whyItMatters}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-900/40">
                <h4 className="text-xs font-semibold text-emerald-300 mb-1">Career Relevance</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{selectedArticle.careerRelevance}</p>
              </div>
            </div>

            {/* Modal Footer with External Link */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500">Verified & Analyzed by TechPulse AI</span>
              <a
                href={selectedArticle.originalArticleLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-colors"
              >
                <span>Read Original Article</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
