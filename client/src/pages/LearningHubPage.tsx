import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { LearningTopic } from '../types';
import { useBookmarks } from '../context/BookmarkContext';
import { MarkdownViewer } from '../components/common/MarkdownViewer';
import { MermaidChart } from '../components/common/MermaidChart';
import {
  GraduationCap,
  CheckCircle2,
  Bookmark,
  Layers,
  HelpCircle,
  BookOpen,
  ArrowRight,
  Code,
  ShieldCheck,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';

export const LearningHubPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [topics, setTopics] = useState<any[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<LearningTopic | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [explanationLevel, setExplanationLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [loading, setLoading] = useState<boolean>(true);
  const [topicLoading, setTopicLoading] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const { savedTopicSlugs, toggleTopicSave } = useBookmarks();

  const categories = [
    'All',
    'AI/GenAI',
    'System Design',
    'Software Engineering',
    'Web Development',
    'Cloud & DevOps',
    'Databases'
  ];

  useEffect(() => {
    const fetchTopics = async () => {
      setLoading(true);
      try {
        const params: any = {};
        if (selectedCategory !== 'All') params.category = selectedCategory;

        const res = await api.get('/learning/topics', { params });
        if (res.data.success) {
          setTopics(res.data.topics || []);
          const topicParam = searchParams.get('topic');
          if (topicParam) {
            loadTopicDetail(topicParam);
          } else if (res.data.topics && res.data.topics.length > 0) {
            loadTopicDetail(res.data.topics[0].slug);
          }
        }
      } catch (err) {
        console.error('Error fetching topics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTopics();
  }, [selectedCategory]);

  const loadTopicDetail = async (slug: string) => {
    setTopicLoading(true);
    try {
      const res = await api.get(`/learning/topics/${slug}`);
      if (res.data.success) {
        setSelectedTopic(res.data.topic);
        setSearchParams({ topic: slug });
      }
    } catch (err) {
      console.error('Error loading topic detail:', err);
    } finally {
      setTopicLoading(false);
    }
  };

  const handleMarkCompleted = async () => {
    if (!selectedTopic) return;
    try {
      await api.post(`/learning/topics/${selectedTopic.slug}/complete`);
      setIsCompleted(true);
    } catch (err) {
      console.error('Error completing topic:', err);
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <GraduationCap className="text-purple-400" />
          <span>Technical Learning Hub (11-Pillar Knowledge Library)</span>
        </h1>
        <p className="text-xs md:text-sm text-slate-400 mt-1">
          Master deep computer science and AI concepts with multi-level depth, architecture diagrams, and interview questions.
        </p>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedCategory === cat
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Two Column Layout: Topics Sidebar + Detailed 11-Pillar View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Topics List (4 cols) */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="text-xs font-mono uppercase text-slate-400 font-semibold px-1">
            Curriculum Modules ({topics.length})
          </div>

          <div className="space-y-2 max-h-[75vh] overflow-y-auto pr-1">
            {topics.map((t) => {
              const isActive = selectedTopic?.slug === t.slug;
              const isSaved = savedTopicSlugs.has(t.slug);
              return (
                <div
                  key={t.slug}
                  onClick={() => loadTopicDetail(t.slug)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isActive
                      ? 'bg-purple-950/30 border-purple-500/50 shadow-md shadow-purple-500/10'
                      : 'glass-panel border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-mono text-purple-300 font-medium">{t.subcategory}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTopicSave(t.slug);
                      }}
                      className={`p-1 rounded ${isSaved ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      <Bookmark size={13} className={isSaved ? 'fill-amber-400' : ''} />
                    </button>
                  </div>
                  <h4 className="font-bold text-sm text-slate-100">{t.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {t.definition}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: 11-Pillar Topic Deep Dive (8 cols) */}
        <div className="lg:col-span-8">
          {topicLoading ? (
            <div className="glass-panel rounded-3xl p-12 flex items-center justify-center min-h-[50vh]">
              <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
            </div>
          ) : selectedTopic ? (
            <div className="glass-panel rounded-3xl p-6 md:p-8 border border-slate-800 space-y-7">
              {/* Top Header & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-purple-950 text-purple-300 border border-purple-800">
                    {selectedTopic.category} • {selectedTopic.subcategory}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-2 leading-tight">
                    {selectedTopic.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleTopicSave(selectedTopic.slug)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                      savedTopicSlugs.has(selectedTopic.slug)
                        ? 'bg-amber-400/10 text-amber-300 border-amber-400/30'
                        : 'bg-slate-850 text-slate-300 border-slate-750 hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark size={14} className={savedTopicSlugs.has(selectedTopic.slug) ? 'fill-amber-400' : ''} />
                    <span>{savedTopicSlugs.has(selectedTopic.slug) ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    onClick={handleMarkCompleted}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-md transition-all ${
                      isCompleted
                        ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    <CheckCircle2 size={14} />
                    <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
                  </button>
                </div>
              </div>

              {/* Multi-Level Explanation Toggle: Beginner, Intermediate, Advanced */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase text-slate-400 font-semibold flex items-center gap-1.5">
                    <Layers size={14} className="text-purple-400" />
                    <span>Explanation Level</span>
                  </span>
                  <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setExplanationLevel(lvl)}
                        className={`capitalize px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                          explanationLevel === lvl
                            ? 'bg-purple-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <p className="text-sm font-semibold text-slate-100">
                    {selectedTopic.levels[explanationLevel].summary}
                  </p>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {selectedTopic.levels[explanationLevel].depthExplanation}
                  </p>
                  <div className="mt-2.5 p-2 rounded-lg bg-purple-950/30 border border-purple-900/40 text-xs text-purple-300">
                    <span className="font-semibold text-purple-400">Key Takeaway: </span>
                    {selectedTopic.levels[explanationLevel].keyTakeaway}
                  </div>
                </div>
              </div>

              {/* 11 Pillars: Pillar 1 - Definition, Why it Exists, Problem it Solves */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs font-mono uppercase text-indigo-400 font-semibold">1. Definition</span>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{selectedTopic.definition}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs font-mono uppercase text-cyan-400 font-semibold">2. Why It Exists</span>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{selectedTopic.whyItExists}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs font-mono uppercase text-amber-400 font-semibold">3. Problem It Solves</span>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{selectedTopic.problemItSolves}</p>
                </div>
              </div>

              {/* Pillar 4 & 5: Internal Mechanism & Mermaid Architecture Diagram */}
              <div className="space-y-3">
                <h3 className="text-sm font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-2">
                  <Code size={16} className="text-purple-400" />
                  <span>4 & 5. Internal Mechanism & Architecture Diagram</span>
                </h3>
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                  {selectedTopic.howItWorksInternally}
                </div>

                {selectedTopic.architectureDiagramMermaid && (
                  <MermaidChart chart={selectedTopic.architectureDiagramMermaid} />
                )}
              </div>

              {/* Pillar 6: Practical Implementation Examples */}
              <div className="space-y-3">
                <h3 className="text-sm font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-2">
                  <Code size={16} className="text-cyan-400" />
                  <span>6. Practical Implementation Code</span>
                </h3>
                <MarkdownViewer content={selectedTopic.practicalExamples} />
              </div>

              {/* Pillar 7, 8, 9: Industry Use Cases, Advantages & Limitations */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs font-mono uppercase text-purple-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 size={14} />
                    <span>7. Industry Use Cases</span>
                  </span>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                    {selectedTopic.industryUseCases.map((u, i) => (
                      <li key={i}>{u}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs font-mono uppercase text-emerald-400 font-semibold flex items-center gap-1.5">
                    <ShieldCheck size={14} />
                    <span>8. Advantages</span>
                  </span>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                    {selectedTopic.advantages.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <span className="text-xs font-mono uppercase text-rose-400 font-semibold flex items-center gap-1.5">
                    <AlertTriangle size={14} />
                    <span>Limitations</span>
                  </span>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                    {selectedTopic.limitations.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Pillar 10: Interview Questions & Model Answers */}
              <div className="space-y-3">
                <h3 className="text-sm font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-2">
                  <HelpCircle size={16} className="text-amber-400" />
                  <span>10. Technical Interview Preparation</span>
                </h3>
                <div className="space-y-3">
                  {selectedTopic.interviewQuestions.map((iq, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white text-sm">Q: {iq.question}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-amber-300 border border-slate-700">
                          {iq.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed pl-3 border-l-2 border-indigo-500">
                        {iq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pillar 11: Reliable Learning Resources */}
              <div className="space-y-3">
                <h3 className="text-sm font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-2">
                  <BookOpen size={16} className="text-indigo-400" />
                  <span>11. Authoritative References & Documentation</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedTopic.learningResources.map((res, i) => (
                    <a
                      key={i}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3 rounded-xl bg-slate-900/60 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/40 transition-all flex items-center justify-between text-xs group"
                    >
                      <div>
                        <span className="font-semibold text-slate-200 group-hover:text-indigo-300 transition-colors">
                          {res.title}
                        </span>
                        <span className="block text-[10px] font-mono text-slate-400 mt-0.5">{res.type}</span>
                      </div>
                      <ExternalLink size={14} className="text-slate-500 group-hover:text-indigo-400" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel text-center py-12 rounded-3xl border border-slate-800">
              <p className="text-sm text-slate-400">Select a topic from the curriculum to begin studying.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
