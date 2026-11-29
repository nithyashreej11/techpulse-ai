import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useBookmarks } from '../context/BookmarkContext';
import { Article, ModelRelease, LearningTopic, DailyDiscovery } from '../types';
import {
  Sparkles,
  Flame,
  ArrowRight,
  Bookmark,
  ExternalLink,
  Cpu,
  GraduationCap,
  Compass,
  Building2,
  CheckCircle2,
  Clock,
  Layers
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    whatYouShouldKnowToday: string;
    topArticles: Article[];
    aiAnnouncements: Article[];
    researchPapers: Article[];
    newModels: ModelRelease[];
    featuredCompanies: any[];
    dailyRecommendation: LearningTopic | null;
    dailyDiscovery: DailyDiscovery | null;
    learningProgress: {
      streakDays: number;
      completedTopicsCount: number;
      bookmarkedCount: number;
      completedDiscoveriesCount: number;
    };
  } | null>(null);

  const { bookmarkedIds, toggleArticleBookmark } = useBookmarks();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('[Dashboard] Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-xs font-mono text-slate-400">Loading Intelligence Feed...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* 1. What You Should Know Today: AI Executive Brief */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-5 md:p-7 border border-indigo-500/30 bg-gradient-to-br from-indigo-950/40 via-slate-900/80 to-slate-950/90 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Sparkles size={16} />
            </span>
            <span className="text-xs font-mono uppercase tracking-wider text-indigo-300 font-semibold">
              What You Should Know Today
            </span>
            <span className="ml-auto text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              Verified Pipeline
            </span>
          </div>

          <p className="text-base md:text-lg text-slate-100 font-medium leading-relaxed">
            {data?.whatYouShouldKnowToday}
          </p>

          <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-amber-400 font-medium">
                <Flame size={14} className="fill-amber-400" />
                <span>{data?.learningProgress.streakDays || 1} Day Streak</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-slate-300">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <span>{data?.learningProgress.completedTopicsCount || 0} Topics Mastered</span>
              </span>
            </div>

            <Link
              to="/news"
              className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
            >
              <span>Explore all news articles</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Quick Action Banners (5-Min Discovery & Daily Recommendation) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Module E Feature: 5-Min Discovery Teaser */}
        {data?.dailyDiscovery && (
          <div className="glass-panel glass-panel-hover rounded-2xl p-5 border border-cyan-500/20 bg-gradient-to-br from-cyan-950/20 to-slate-900/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="flex items-center gap-1.5 text-cyan-400 font-semibold font-mono">
                  <Compass size={15} />
                  <span>5-Minute Discovery</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800">
                  {data.dailyDiscovery.category}
                </span>
              </div>
              <h3 className="text-base font-bold text-white mb-1.5 line-clamp-1">
                {data.dailyDiscovery.title}
              </h3>
              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                {data.dailyDiscovery.shortIntro}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Clock size={12} />
                <span>3-Question Quiz Included</span>
              </span>
              <Link
                to="/discovery"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 text-xs font-medium border border-cyan-500/30 transition-colors"
              >
                <span>Start Lesson</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        )}

        {/* Module D Feature: Daily Recommended Topic */}
        {data?.dailyRecommendation && (
          <div className="glass-panel glass-panel-hover rounded-2xl p-5 border border-purple-500/20 bg-gradient-to-br from-purple-950/20 to-slate-900/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="flex items-center gap-1.5 text-purple-400 font-semibold font-mono">
                  <GraduationCap size={15} />
                  <span>Core Architecture Track</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-800">
                  {data.dailyRecommendation.category}
                </span>
              </div>
              <h3 className="text-base font-bold text-white mb-1.5 line-clamp-1">
                {data.dailyRecommendation.title}
              </h3>
              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                {data.dailyRecommendation.definition}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Layers size={12} />
                <span>11-Pillar Deep Dive</span>
              </span>
              <Link
                to={`/hub?topic=${data.dailyRecommendation.slug}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs font-medium border border-purple-500/30 transition-colors"
              >
                <span>Study Concept</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* 3. Top Today's Developments (Module B) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white">Today's Top Developments</h2>
            <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
              {data?.topArticles.length || 0}
            </span>
          </div>
          <Link to="/news" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">
            View All News &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.topArticles.map((article) => {
            const isBookmarked = bookmarkedIds.has(article._id);
            return (
              <div
                key={article._id}
                className="glass-panel glass-panel-hover rounded-2xl p-4 flex flex-col justify-between border border-slate-800 hover:border-indigo-500/30 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-indigo-950/70 text-indigo-300 border border-indigo-800/80 truncate">
                      {article.category}
                    </span>
                    <button
                      onClick={() => toggleArticleBookmark(article._id)}
                      className={`p-1 rounded-lg transition-colors ${
                        isBookmarked ? 'text-amber-400 bg-amber-400/10' : 'text-slate-500 hover:text-slate-300'
                      }`}
                      title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Article'}
                    >
                      <Bookmark size={14} className={isBookmarked ? 'fill-amber-400' : ''} />
                    </button>
                  </div>

                  <h3 className="font-semibold text-sm text-slate-100 hover:text-indigo-300 transition-colors line-clamp-2 leading-snug">
                    <a href={article.originalArticleLink} target="_blank" rel="noopener noreferrer">
                      {article.headline}
                    </a>
                  </h3>

                  <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                    {article.summary}
                  </p>

                  {/* Career & Technical Relevance Pill */}
                  <div className="mt-3 p-2 rounded-xl bg-slate-900/80 border border-slate-800/80 text-[11px] text-indigo-300">
                    <span className="font-semibold text-indigo-400">Why It Matters: </span>
                    <span className="text-slate-300 line-clamp-2">{article.whyItMatters}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="truncate max-w-[140px]">{article.source}</span>
                  <a
                    href={article.originalArticleLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-indigo-400 hover:underline"
                  >
                    <span>Original Source</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Frontier AI Model Releases (Module C) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu size={18} className="text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Tracked Frontier AI Models</h2>
          </div>
          <Link to="/models" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">
            Model Matrix & Compare &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data?.newModels.map((model) => (
            <div
              key={model._id}
              className="glass-panel glass-panel-hover rounded-2xl p-4 border border-slate-800 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-xs font-semibold text-white truncate">{model.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {model.developer}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-400 mt-2">
                  <div className="flex justify-between">
                    <span>Context Window:</span>
                    <span className="font-mono text-slate-200">{model.contextWindow}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>License:</span>
                    <span className="font-mono text-emerald-400 truncate max-w-[110px]">{model.license}</span>
                  </div>
                  {model.benchmarks?.[0] && (
                    <div className="flex justify-between">
                      <span className="truncate max-w-[100px]">{model.benchmarks[0].benchmarkName}:</span>
                      <span className="font-mono text-indigo-300 font-bold">
                        {model.benchmarks[0].score}{model.benchmarks[0].metric}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500">
                  {new Date(model.releaseDate).toLocaleDateString()}
                </span>
                <Link
                  to="/models"
                  className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
                >
                  <span>Specs</span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Company Intelligence Quick View (Module G) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 size={18} className="text-cyan-400" />
            <h2 className="text-lg font-bold text-white">Company Intelligence & Engineering Blogs</h2>
          </div>
          <Link to="/companies" className="text-xs text-cyan-400 hover:text-cyan-300 font-medium">
            View All Companies &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data?.featuredCompanies.map((c) => (
            <div key={c._id} className="glass-panel rounded-2xl p-4 border border-slate-800">
              <h3 className="font-bold text-white text-base">{c.name}</h3>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">{c.overview}</p>
              <div className="mt-3 flex items-center justify-between text-xs">
                <a
                  href={c.engineeringBlogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:underline flex items-center gap-1 text-[11px]"
                >
                  <span>Engineering Blog</span>
                  <ExternalLink size={11} />
                </a>
                <a
                  href={c.careersPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:underline flex items-center gap-1 text-[11px]"
                >
                  <span>Careers</span>
                  <ExternalLink size={11} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
