import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Search, Sparkles, Cpu, GraduationCap, Building2, Briefcase, Newspaper, ExternalLink, Loader2 } from 'lucide-react';
import { MarkdownViewer } from '../components/common/MarkdownViewer';

export const GlobalSearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const [searchInput, setSearchInput] = useState<string>(queryParam);
  const [loading, setLoading] = useState<boolean>(false);
  const [synthesizing, setSynthesizing] = useState<boolean>(false);
  const [aiSynthesis, setAiSynthesis] = useState<string | null>(null);
  const [results, setResults] = useState<{
    articles: any[];
    models: any[];
    topics: any[];
    companies: any[];
    jobs: any[];
  } | null>(null);

  useEffect(() => {
    if (queryParam.trim()) {
      executeSearch(queryParam.trim());
    }
  }, [queryParam]);

  const executeSearch = async (term: string) => {
    setLoading(true);
    setAiSynthesis(null);
    try {
      const res = await api.get('/search', { params: { q: term } });
      if (res.data.success) {
        setResults(res.data.results);
      }
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearchParams({ q: searchInput.trim() });
    }
  };

  const handleSynthesize = async () => {
    if (!queryParam.trim()) return;
    setSynthesizing(true);
    try {
      const contextSummary = results
        ? `Articles found: ${results.articles.map((a) => a.headline).join('; ')}. Models: ${results.models.map((m) => m.name).join('; ')}. Topics: ${results.topics.map((t) => t.title).join('; ')}`
        : '';

      const res = await api.post('/search/synthesize', {
        query: queryParam,
        contextSummary
      });

      if (res.data.success) {
        setAiSynthesis(res.data.synthesis);
      }
    } catch (err) {
      console.error('Synthesis error:', err);
    } finally {
      setSynthesizing(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Search Header Form */}
      <div className="glass-panel rounded-3xl p-6 md:p-8 border border-slate-800 bg-slate-900/60 shadow-xl space-y-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <Search className="text-indigo-400" />
          <span>Unified Technology Intelligence Search</span>
        </h1>
        <p className="text-xs md:text-sm text-slate-400">
          Query across news articles, frontier AI models, CS curriculum topics, tech companies, and career openings.
        </p>

        <form onSubmit={handleFormSubmit} className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search concepts (e.g. 'RAG', 'DeepSeek', 'MCP', 'Redis', 'Transformer')..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-inner"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition-all shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {/* AI Synthesis Callout Button & Output */}
      {queryParam && (
        <div className="glass-panel rounded-3xl p-5 md:p-6 border border-indigo-500/30 bg-gradient-to-br from-indigo-950/30 via-slate-900/80 to-slate-950/90 shadow-2xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-400" />
              <h3 className="font-bold text-sm md:text-base text-white">
                AI Synthesis Overview: &ldquo;{queryParam}&rdquo;
              </h3>
            </div>

            {!aiSynthesis && (
              <button
                onClick={handleSynthesize}
                disabled={synthesizing}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-md transition-all disabled:opacity-50"
              >
                {synthesizing ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                <span>{synthesizing ? 'Synthesizing...' : 'Synthesize with Groq AI'}</span>
              </button>
            )}
          </div>

          {aiSynthesis && (
            <div className="pt-3 border-t border-slate-800/80">
              <MarkdownViewer content={aiSynthesis} />
            </div>
          )}
        </div>
      )}

      {/* Results Container */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      ) : results ? (
        <div className="space-y-8">
          {/* Section: News Articles */}
          {results.articles.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-mono uppercase text-indigo-400 font-bold flex items-center gap-2">
                <Newspaper size={16} />
                <span>News Intelligence ({results.articles.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.articles.map((a: any) => (
                  <div key={a._id} className="glass-panel p-4 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-mono text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800">
                      {a.category}
                    </span>
                    <h4 className="font-bold text-white text-sm mt-1.5 line-clamp-1">{a.headline}</h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{a.summary}</p>
                    <a
                      href={a.originalArticleLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 flex items-center gap-1 text-[11px] text-indigo-400 hover:underline"
                    >
                      <span>Read Original ({a.source})</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: AI Models */}
          {results.models.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-mono uppercase text-cyan-400 font-bold flex items-center gap-2">
                <Cpu size={16} />
                <span>AI Models ({results.models.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.models.map((m: any) => (
                  <div key={m._id} className="glass-panel p-4 rounded-2xl border border-slate-800">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-white text-sm">{m.name}</span>
                      <span className="font-mono text-[10px] text-slate-400">{m.developer}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">Context: {m.contextWindow} • License: {m.license}</p>
                    <Link
                      to="/models"
                      className="mt-3 inline-block text-[11px] text-cyan-400 hover:underline"
                    >
                      View in Model Tracker &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: Learning Curriculum Topics */}
          {results.topics.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-mono uppercase text-purple-400 font-bold flex items-center gap-2">
                <GraduationCap size={16} />
                <span>Curriculum Knowledge Topics ({results.topics.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.topics.map((t: any) => (
                  <div key={t.slug} className="glass-panel p-4 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-mono text-purple-300 bg-purple-950 px-2 py-0.5 rounded border border-purple-800">
                      {t.category}
                    </span>
                    <h4 className="font-bold text-white text-sm mt-1">{t.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{t.definition}</p>
                    <Link
                      to={`/hub?topic=${t.slug}`}
                      className="mt-3 inline-block text-[11px] text-purple-400 hover:underline"
                    >
                      Open 11-Pillar Topic &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: Companies & Jobs */}
          {(results.companies.length > 0 || results.jobs.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.companies.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-mono uppercase text-slate-300 font-bold flex items-center gap-2">
                    <Building2 size={16} />
                    <span>Companies ({results.companies.length})</span>
                  </h3>
                  <div className="space-y-2">
                    {results.companies.map((c: any) => (
                      <div key={c._id} className="glass-panel p-3.5 rounded-xl border border-slate-800">
                        <span className="font-bold text-white text-sm">{c.name}</span>
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{c.overview}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {results.jobs.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-mono uppercase text-emerald-400 font-bold flex items-center gap-2">
                    <Briefcase size={16} />
                    <span>Careers ({results.jobs.length})</span>
                  </h3>
                  <div className="space-y-2">
                    {results.jobs.map((j: any) => (
                      <div key={j._id} className="glass-panel p-3.5 rounded-xl border border-slate-800">
                        <span className="font-bold text-white text-sm">{j.title}</span>
                        <p className="text-xs text-slate-400 mt-0.5">{j.company} • {j.location}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
