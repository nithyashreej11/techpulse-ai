import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Note, UserProgressData, Article, LearningTopic } from '../types';
import { MarkdownViewer } from '../components/common/MarkdownViewer';
import {
  BookmarkCheck,
  FileText,
  Plus,
  Trash2,
  ExternalLink,
  Flame,
  Award,
  Layers,
  Tag,
  CheckCircle2,
  FolderPlus,
  X
} from 'lucide-react';

export const PKMPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'notes' | 'progress'>('notes');
  const [progress, setProgress] = useState<UserProgressData | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // New Note Modal
  const [showNoteModal, setShowNoteModal] = useState<boolean>(false);
  const [noteTitle, setNoteTitle] = useState<string>('');
  const [noteContent, setNoteContent] = useState<string>('');
  const [noteCollection, setNoteCollection] = useState<string>('General Notes');
  const [noteTags, setNoteTags] = useState<string>('');

  useEffect(() => {
    fetchPKMData();
  }, []);

  const fetchPKMData = async () => {
    setLoading(true);
    try {
      const [progRes, notesRes] = await Promise.all([
        api.get('/pkm/progress'),
        api.get('/pkm/notes')
      ]);

      if (progRes.data.success) {
        setProgress(progRes.data.progress);
      }
      if (notesRes.data.success) {
        setNotes(notesRes.data.notes);
      }
    } catch (err) {
      console.error('Error fetching PKM data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;

    try {
      const tagsArray = noteTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await api.post('/pkm/notes', {
        title: noteTitle.trim(),
        content: noteContent.trim(),
        collectionName: noteCollection.trim() || 'General Notes',
        tags: tagsArray
      });

      if (res.data.success) {
        setNotes((prev) => [res.data.note, ...prev]);
        setShowNoteModal(false);
        setNoteTitle('');
        setNoteContent('');
        setNoteTags('');
      }
    } catch (err) {
      console.error('Error creating note:', err);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      await api.delete(`/pkm/notes/${id}`);
      setNotes((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      console.error('Error deleting note:', err);
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <BookmarkCheck className="text-indigo-400" />
            <span>Personal Knowledge Management (PKM)</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            Maintain your personal notes, bookmarked articles, saved curriculum tracks, and learning streaks.
          </p>
        </div>

        <button
          onClick={() => setShowNoteModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/30 transition-all self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>New Personal Note</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'notes'
              ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText size={14} className="text-indigo-400" />
          <span>Personal Notes ({notes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('bookmarks')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'bookmarks'
              ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookmarkCheck size={14} className="text-amber-400" />
          <span>Bookmarked Articles ({progress?.bookmarkedArticles?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('progress')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'progress'
              ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Award size={14} className="text-emerald-400" />
          <span>Learning Analytics & Streaks</span>
        </button>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      ) : activeTab === 'notes' ? (
        /* Personal Notes Grid */
        notes.length === 0 ? (
          <div className="glass-panel text-center py-12 rounded-3xl border border-slate-800">
            <p className="text-sm text-slate-300">No personal notes created yet.</p>
            <button
              onClick={() => setShowNoteModal(true)}
              className="mt-3 text-xs text-indigo-400 hover:underline"
            >
              Write your first technical note &rarr;
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {notes.map((note) => (
              <div
                key={note._id}
                className="glass-panel rounded-2xl p-5 border border-slate-800 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                      {note.collectionName}
                    </span>
                    <button
                      onClick={() => handleDeleteNote(note._id)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                      title="Delete note"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <h3 className="font-bold text-base text-white">{note.title}</h3>

                  <div className="mt-2 text-xs text-slate-300 max-h-48 overflow-y-auto pr-1">
                    <MarkdownViewer content={note.content} />
                  </div>

                  {note.tags && note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {note.tags.map((t, idx) => (
                        <span key={idx} className="text-[10px] text-slate-400 font-mono">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-800/80 text-[10px] font-mono text-slate-500">
                  Last updated {new Date(note.updatedAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )
      ) : activeTab === 'bookmarks' ? (
        /* Bookmarked Articles */
        progress?.bookmarkedArticles?.length === 0 ? (
          <div className="glass-panel text-center py-12 rounded-3xl border border-slate-800">
            <p className="text-sm text-slate-300">You have not bookmarked any articles yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {progress?.bookmarkedArticles?.map((article: any) => (
              <div
                key={article._id}
                className="glass-panel rounded-2xl p-5 border border-slate-800 flex flex-col justify-between space-y-3"
              >
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-800">
                    {article.category}
                  </span>
                  <h4 className="font-bold text-sm text-white mt-2 line-clamp-2">{article.headline}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-3">{article.summary}</p>
                </div>
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px] truncate max-w-[120px]">{article.source}</span>
                  <a
                    href={article.originalArticleLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-indigo-400 hover:underline"
                  >
                    <span>Read</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Learning Analytics & Streak Tab */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-panel p-5 rounded-2xl border border-amber-500/30 bg-amber-950/20 flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400">
                <Flame size={24} className="fill-amber-400" />
              </div>
              <div>
                <span className="text-2xl font-bold font-mono text-white">{progress?.streakDays || 1} Days</span>
                <p className="text-xs text-amber-300">Active Learning Streak</p>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-purple-500/30 bg-purple-950/20 flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-400">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <span className="text-2xl font-bold font-mono text-white">
                  {progress?.completedTopics?.length || 0} Topics
                </span>
                <p className="text-xs text-purple-300">Curriculum Completed</p>
              </div>
            </div>

            <div className="glass-panel p-5 rounded-2xl border border-cyan-500/30 bg-cyan-950/20 flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-400">
                <Award size={24} />
              </div>
              <div>
                <span className="text-2xl font-bold font-mono text-white">
                  {progress?.completedDiscoveries?.length || 0} Discoveries
                </span>
                <p className="text-xs text-cyan-300">5-Min Lessons Mastered</p>
              </div>
            </div>
          </div>

          {/* Quiz Score History */}
          <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
            <h3 className="font-bold text-base text-white">Knowledge-Check Quizzes Record</h3>
            {progress?.quizScores?.length === 0 ? (
              <p className="text-xs text-slate-400">No quizzes completed yet. Take the 5-minute discovery quiz to track retention.</p>
            ) : (
              <div className="space-y-2">
                {progress?.quizScores?.map((qs, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-200 capitalize">{qs.discoverySlug.replace(/-/g, ' ')}</span>
                      <span className="block text-[10px] font-mono text-slate-500">{new Date(qs.date).toLocaleDateString()}</span>
                    </div>
                    <span className="font-mono font-bold text-emerald-400 text-sm">
                      {qs.score} / {qs.total}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel w-full max-w-lg rounded-3xl p-6 border border-slate-700 bg-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-white">Write Personal Technical Note</h3>
              <button
                onClick={() => setShowNoteModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateNote} className="space-y-3">
              <div>
                <label className="text-xs font-mono text-slate-400">Note Title</label>
                <input
                  type="text"
                  placeholder="e.g. MLA KV-Cache optimization notes..."
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400">Collection Folder</label>
                <input
                  type="text"
                  placeholder="e.g. AI Architecture, System Design"
                  value={noteCollection}
                  onChange={(e) => setNoteCollection(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400">Content (Markdown Supported)</label>
                <textarea
                  placeholder="Write your technical synthesis, interview takeaways, or code snippet..."
                  rows={6}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400">Tags (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. ai, attention, latency, deepseek"
                  value={noteTags}
                  onChange={(e) => setNoteTags(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 mt-1"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
