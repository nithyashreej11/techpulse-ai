import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { DailyDiscovery } from '../types';
import { MarkdownViewer } from '../components/common/MarkdownViewer';
import confetti from 'canvas-confetti';
import {
  Compass,
  CheckCircle,
  HelpCircle,
  Sparkles,
  Flame,
  Award,
  ArrowRight,
  ExternalLink,
  RotateCcw
} from 'lucide-react';

export const DailyDiscoveryPage: React.FC = () => {
  const [discovery, setDiscovery] = useState<DailyDiscovery | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizResults, setQuizResults] = useState<any>(null);

  useEffect(() => {
    const fetchDiscovery = async () => {
      try {
        const res = await api.get('/discovery/today');
        if (res.data.success && res.data.discovery) {
          setDiscovery(res.data.discovery);
          setUserAnswers(new Array(res.data.discovery.quizQuestions.length).fill(-1));
        }
      } catch (err) {
        console.error('Error fetching discovery:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDiscovery();
  }, []);

  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    if (quizSubmitted) return;
    const next = [...userAnswers];
    next[questionIndex] = optionIndex;
    setUserAnswers(next);
  };

  const handleSubmitQuiz = async () => {
    if (!discovery) return;
    if (userAnswers.some((ans) => ans === -1)) {
      alert('Please answer all 3 questions before submitting your knowledge check.');
      return;
    }

    try {
      const res = await api.post(`/discovery/${discovery.slug}/quiz`, {
        answers: userAnswers
      });
      if (res.data.success) {
        setQuizResults(res.data);
        setQuizSubmitted(true);
        if (res.data.score === discovery.quizQuestions.length) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      }
    } catch (err) {
      console.error('Quiz submission error:', err);
    }
  };

  const handleRetake = () => {
    if (!discovery) return;
    setUserAnswers(new Array(discovery.quizQuestions.length).fill(-1));
    setQuizSubmitted(false);
    setQuizResults(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!discovery) {
    return (
      <div className="glass-panel text-center py-12 rounded-3xl border border-slate-800">
        <p className="text-slate-300">No discovery lesson found for today.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 md:pb-8">
      {/* Header Banner */}
      <div className="glass-panel relative rounded-3xl p-6 md:p-8 border border-cyan-500/30 bg-gradient-to-br from-cyan-950/30 via-slate-900/80 to-slate-950/90 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between text-xs mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Compass size={18} />
            </span>
            <span className="font-mono text-cyan-300 font-semibold uppercase tracking-wider">
              Discover Something New (5–10 Min Daily)
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700">
            {discovery.category}
          </span>
        </div>

        <h1 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
          {discovery.title}
        </h1>

        <p className="text-sm md:text-base text-slate-200 mt-3 leading-relaxed">
          {discovery.shortIntro}
        </p>
      </div>

      {/* Problem Solved & Internal Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-2">
          <span className="text-xs font-mono uppercase text-amber-400 font-semibold tracking-wider">
            Problem It Solves
          </span>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            {discovery.problemItSolves}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-2">
          <span className="text-xs font-mono uppercase text-indigo-400 font-semibold tracking-wider">
            How It Works Internally
          </span>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            {discovery.howItWorks}
          </p>
        </div>
      </div>

      {/* Practical Code Example */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-3">
        <h3 className="text-sm font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-2">
          <Sparkles size={16} className="text-cyan-400" />
          <span>Practical Architecture & Code Example</span>
        </h3>
        <MarkdownViewer content={discovery.practicalExample} />
      </div>

      {/* Real-World Applications & Tools to Explore */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-2">
          <span className="text-xs font-mono uppercase text-emerald-400 font-semibold tracking-wider">
            Real-World Industry Applications
          </span>
          <ul className="space-y-2 mt-2">
            {discovery.realWorldApplications.map((app, i) => (
              <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                <CheckCircle size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>{app}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-2">
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Tools to Explore
          </span>
          <div className="space-y-2 mt-2">
            {discovery.toolsToExplore.map((tool, i) => (
              <a
                key={i}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-850 border border-slate-800 flex items-center justify-between text-xs group transition-all"
              >
                <div>
                  <span className="font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors">
                    {tool.name}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-0.5">{tool.description}</p>
                </div>
                <ExternalLink size={13} className="text-slate-500 group-hover:text-cyan-400 shrink-0 ml-2" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Question Interactive Knowledge Check */}
      <div className="glass-panel rounded-3xl p-6 md:p-8 border border-indigo-500/30 bg-slate-900/90 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
              <Award size={20} />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-white">Daily 3-Question Knowledge Check</h2>
              <p className="text-xs text-slate-400">Validate your understanding and reinforce retention.</p>
            </div>
          </div>

          {quizSubmitted && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-lg font-bold font-mono text-emerald-400">
                  {quizResults?.score} / {quizResults?.total}
                </span>
                <span className="block text-[10px] font-mono text-slate-400">Score ({quizResults?.percentage}%)</span>
              </div>
              <button
                onClick={handleRetake}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title="Retake Quiz"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Questions List */}
        <div className="space-y-6">
          {discovery.quizQuestions.map((q, qIndex) => {
            const selectedOption = userAnswers[qIndex];
            const isSubmitted = quizSubmitted;
            const resultItem = quizResults?.results?.[qIndex];

            return (
              <div key={qIndex} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-start gap-2">
                  <span className="text-xs font-mono text-indigo-400 font-bold mt-0.5">Q{qIndex + 1}.</span>
                  <p className="text-sm font-semibold text-slate-100">{q.question}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                  {q.options.map((option, optIndex) => {
                    const isSelected = selectedOption === optIndex;
                    let optionStyle = 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-850';

                    if (isSubmitted) {
                      if (optIndex === q.correctOptionIndex) {
                        optionStyle = 'border-emerald-500/60 bg-emerald-950/40 text-emerald-200 font-semibold';
                      } else if (isSelected && !resultItem?.isCorrect) {
                        optionStyle = 'border-rose-500/60 bg-rose-950/40 text-rose-200';
                      } else {
                        optionStyle = 'border-slate-850 bg-slate-950 text-slate-500 opacity-60';
                      }
                    } else if (isSelected) {
                      optionStyle = 'border-indigo-500 bg-indigo-600/20 text-white font-medium';
                    }

                    return (
                      <button
                        key={optIndex}
                        onClick={() => handleSelectOption(qIndex, optIndex)}
                        disabled={quizSubmitted}
                        className={`text-left p-3 rounded-xl border text-xs transition-all ${optionStyle}`}
                      >
                        <div className="flex items-start gap-2">
                          <span className="font-mono text-[10px] text-slate-400 mt-0.5">
                            {String.fromCharCode(65 + optIndex)}.
                          </span>
                          <span>{option}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <div className={`p-3 rounded-xl text-xs mt-2 ${
                    resultItem?.isCorrect
                      ? 'bg-emerald-950/20 border border-emerald-900/40 text-emerald-300'
                      : 'bg-amber-950/20 border border-amber-900/40 text-amber-300'
                  }`}>
                    <span className="font-semibold">{resultItem?.isCorrect ? 'Correct!' : 'Incorrect.'} </span>
                    <span>{q.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit Quiz Action */}
        {!quizSubmitted && (
          <div className="flex justify-end pt-2">
            <button
              onClick={handleSubmitQuiz}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition-all"
            >
              <span>Submit Knowledge Check</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Technical Interview Question Highlight */}
      {discovery.interviewQuestions && discovery.interviewQuestions.length > 0 && (
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-3">
          <h3 className="text-sm font-mono uppercase tracking-wider text-amber-400 font-bold flex items-center gap-2">
            <HelpCircle size={16} />
            <span>Interview Question for this Concept</span>
          </h3>
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <p className="font-bold text-sm text-white mb-2">
              Q: {discovery.interviewQuestions[0].question}
            </p>
            <p className="text-xs text-slate-300 leading-relaxed pl-3 border-l-2 border-amber-500">
              {discovery.interviewQuestions[0].answer}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
