import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { ChatThread, ChatMessage } from '../types';
import { MarkdownViewer } from '../components/common/MarkdownViewer';
import {
  Bot,
  Send,
  Plus,
  Trash2,
  ExternalLink,
  Search,
  Sparkles,
  MessageSquare,
  Globe,
  Loader2
} from 'lucide-react';

export const ChatbotPage: React.FC = () => {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [currentThread, setCurrentThread] = useState<ChatThread | null>(null);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);
  const [loadingThreads, setLoadingThreads] = useState<boolean>(true);
  const [searchFilter, setSearchFilter] = useState<string>('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedPrompts = [
    'How does Multi-Head Latent Attention in DeepSeek work mathematically?',
    'Explain the Model Context Protocol (MCP) and how to write a server',
    'What are the latest developments in AI reasoning and inference scaling?',
    'Design a high-throughput distributed caching architecture with Redis'
  ];

  useEffect(() => {
    fetchThreads();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentThread?.messages, sending]);

  const fetchThreads = async () => {
    try {
      const res = await api.get('/chat/threads');
      if (res.data.success) {
        setThreads(res.data.threads);
        if (res.data.threads.length > 0 && !currentThread) {
          loadThread(res.data.threads[0]._id);
        } else if (res.data.threads.length === 0) {
          handleNewThread();
        }
      }
    } catch (err) {
      console.error('Error fetching threads:', err);
    } finally {
      setLoadingThreads(false);
    }
  };

  const loadThread = async (id: string) => {
    try {
      const res = await api.get(`/chat/threads/${id}`);
      if (res.data.success) {
        setCurrentThread(res.data.thread);
      }
    } catch (err) {
      console.error('Error loading thread:', err);
    }
  };

  const handleNewThread = async () => {
    try {
      const res = await api.post('/chat/threads', { title: 'New Conversation' });
      if (res.data.success) {
        setThreads((prev) => [res.data.thread, ...prev]);
        setCurrentThread(res.data.thread);
      }
    } catch (err) {
      console.error('Error creating thread:', err);
    }
  };

  const handleDeleteThread = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.delete(`/chat/threads/${id}`);
      const remaining = threads.filter((t) => t._id !== id);
      setThreads(remaining);
      if (currentThread?._id === id) {
        if (remaining.length > 0) {
          loadThread(remaining[0]._id);
        } else {
          handleNewThread();
        }
      }
    } catch (err) {
      console.error('Error deleting thread:', err);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || sending || !currentThread) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    // Optimistically update UI
    setCurrentThread((prev) =>
      prev ? { ...prev, messages: [...prev.messages, userMsg] } : null
    );
    setInputMessage('');
    setSending(true);

    try {
      const res = await api.post(`/chat/threads/${currentThread._id}/message`, {
        content: text
      });

      if (res.data.success) {
        const assistantMsg: ChatMessage = res.data.message;
        setCurrentThread((prev) =>
          prev ? { ...prev, messages: [...prev.messages, assistantMsg] } : null
        );
        fetchThreads(); // Refresh thread titles in sidebar
      }
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setSending(false);
    }
  };

  const filteredThreads = threads.filter((t) =>
    t.title.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-120px)] flex gap-4 pb-16 md:pb-0">
      {/* Sidebar: Conversation Threads */}
      <div className="w-72 hidden md:flex flex-col glass-panel rounded-3xl p-3 border border-slate-800">
        <button
          onClick={handleNewThread}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/30 transition-all mb-3"
        >
          <Plus size={16} />
          <span>New Conversation</span>
        </button>

        {/* Search threads */}
        <div className="relative mb-3">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search previous chats..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Threads List */}
        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          {filteredThreads.map((t) => {
            const isActive = currentThread?._id === t._id;
            return (
              <div
                key={t._id}
                onClick={() => loadThread(t._id)}
                className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs transition-all ${
                  isActive
                    ? 'bg-slate-800 text-white font-medium border border-indigo-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <MessageSquare size={14} className={isActive ? 'text-indigo-400' : 'text-slate-500'} />
                  <span className="truncate">{t.title}</span>
                </div>
                <button
                  onClick={(e) => handleDeleteThread(t._id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-400 transition-opacity"
                  title="Delete thread"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col glass-panel rounded-3xl border border-slate-800 overflow-hidden bg-slate-900/40">
        {/* Chat Header */}
        <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Bot size={18} />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white truncate max-w-xs md:max-w-md">
                {currentThread?.title || 'TechPulse AI Mentor'}
              </h2>
              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Groq High-Speed Inference • Real-Time Search Grounded</span>
              </span>
            </div>
          </div>

          <button
            onClick={handleNewThread}
            className="md:hidden flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-xl"
          >
            <Plus size={14} />
            <span>New</span>
          </button>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {currentThread?.messages.length === 0 ? (
            <div className="max-w-xl mx-auto text-center py-12 space-y-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center mx-auto">
                <Sparkles size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Ask Anything About Tech & AI</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  I can review architectures, explain code, analyze breaking AI model releases, or guide you on interview preparation.
                </p>
              </div>

              {/* Prompt Suggestions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {suggestedPrompts.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(p)}
                    className="p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 text-xs text-slate-300 hover:text-indigo-300 transition-colors"
                  >
                    &ldquo;{p}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          ) : (
            currentThread?.messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={index}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-400 flex items-center justify-center shrink-0 mt-1">
                      <Bot size={16} />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 text-xs md:text-sm leading-relaxed ${
                      isUser
                        ? 'bg-indigo-600 text-white rounded-tr-none'
                        : 'glass-panel bg-slate-900/90 border-slate-800 text-slate-100 rounded-tl-none space-y-3'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <>
                        <MarkdownViewer content={msg.content} />

                        {/* Citations / Sources Pill */}
                        {msg.citations && msg.citations.length > 0 && (
                          <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
                            <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold flex items-center gap-1">
                              <Globe size={11} className="text-cyan-400" />
                              <span>Verified Search Grounding Citations</span>
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {msg.citations.map((c, cIdx) => (
                                <a
                                  key={cIdx}
                                  href={c.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-[11px] text-cyan-300 hover:underline transition-colors"
                                >
                                  <span className="truncate max-w-[150px]">{c.title}</span>
                                  <ExternalLink size={10} />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex gap-3 items-center text-slate-400 text-xs">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-400 flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="flex items-center gap-2 p-3 rounded-2xl glass-panel border border-slate-800">
                <Loader2 size={14} className="animate-spin text-indigo-400" />
                <span>Synthesizing response & citations...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="p-3 md:p-4 border-t border-slate-800 bg-slate-950/60">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask a technical question (e.g. 'Explain Transformers attention mechanism')..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={sending}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 text-xs md:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || sending}
              className="p-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold shadow-lg shadow-indigo-600/30 transition-all shrink-0"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
