import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ModelRelease } from '../types';
import {
  Cpu,
  CheckCircle,
  ExternalLink,
  Scale,
  Sparkles,
  Zap,
  DollarSign,
  Layers,
  X
} from 'lucide-react';

export const ModelTrackerPage: React.FC = () => {
  const [models, setModels] = useState<ModelRelease[]>([]);
  const [selectedDeveloper, setSelectedDeveloper] = useState<string>('All');
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedForComparison, setSelectedForComparison] = useState<string[]>([]);
  const [showComparisonModal, setShowComparisonModal] = useState<boolean>(false);
  const [comparisonModels, setComparisonModels] = useState<ModelRelease[]>([]);

  const developers = [
    'All',
    'DeepSeek',
    'Anthropic',
    'OpenAI',
    'Meta',
    'Alibaba Qwen',
    'Google DeepMind',
    'Mistral'
  ];

  useEffect(() => {
    const fetchModels = async () => {
      setLoading(true);
      try {
        const params: any = {};
        if (selectedDeveloper !== 'All') params.developer = selectedDeveloper;

        const res = await api.get('/models', { params });
        if (res.data.success) {
          setModels(res.data.models || []);
        }
      } catch (err) {
        console.error('Error fetching models:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, [selectedDeveloper]);

  const toggleSelectForComparison = (id: string) => {
    setSelectedForComparison((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const handleOpenComparison = async () => {
    if (selectedForComparison.length < 2) return;
    try {
      const res = await api.get(`/models/compare?ids=${selectedForComparison.join(',')}`);
      if (res.data.success) {
        setComparisonModels(res.data.models);
        setShowComparisonModal(true);
      }
    } catch (err) {
      console.error('Comparison error:', err);
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Cpu className="text-indigo-400" />
            <span>AI Model Tracker & Specs Registry</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            Verified benchmark scores, context window limits, token pricing, and architectural breakthroughs.
          </p>
        </div>

        {selectedForComparison.length >= 2 && (
          <button
            onClick={handleOpenComparison}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all animate-pulse"
          >
            <Scale size={15} />
            <span>Compare Selected ({selectedForComparison.length})</span>
          </button>
        )}
      </div>

      {/* Developer Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {developers.map((dev) => (
          <button
            key={dev}
            onClick={() => setSelectedDeveloper(dev)}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedDeveloper === dev
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {dev}
          </button>
        ))}
      </div>

      {/* Models Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {models.map((model) => {
            const isCompared = selectedForComparison.includes(model._id);
            return (
              <div
                key={model._id}
                className={`glass-panel rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                  isCompared
                    ? 'border-indigo-500/80 bg-indigo-950/20 shadow-lg shadow-indigo-500/10'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Top Bar: Developer & Compare Checkbox */}
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-800 font-semibold">
                      {model.developer}
                    </span>
                    <button
                      onClick={() => toggleSelectForComparison(model._id)}
                      className={`text-xs flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-colors ${
                        isCompared
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-slate-850 text-slate-400 hover:text-slate-200 border-slate-750'
                      }`}
                    >
                      <Scale size={12} />
                      <span>{isCompared ? 'Selected' : 'Compare'}</span>
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-white tracking-tight">{model.name}</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    Released: {new Date(model.releaseDate).toLocaleDateString()} • v{model.version}
                  </p>

                  {/* Architecture & License */}
                  <div className="mt-3.5 space-y-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800">
                      <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                        <Layers size={13} className="text-indigo-400" />
                        <span>Architecture</span>
                      </span>
                      <p className="text-slate-400 text-xs mt-0.5">{model.architecture}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80">
                        <span className="text-slate-400 text-[10px]">Context Window</span>
                        <p className="font-mono text-slate-200 font-semibold">{model.contextWindow}</p>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80">
                        <span className="text-slate-400 text-[10px]">License</span>
                        <p className="font-mono text-emerald-400 font-semibold truncate">{model.license}</p>
                      </div>
                    </div>
                  </div>

                  {/* Verified Benchmarks */}
                  {model.benchmarks && model.benchmarks.length > 0 && (
                    <div className="mt-3">
                      <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold tracking-wider flex items-center gap-1">
                        <Zap size={12} className="text-amber-400" />
                        <span>Verified Benchmarks</span>
                      </span>
                      <div className="grid grid-cols-2 gap-2 mt-1.5">
                        {model.benchmarks.slice(0, 4).map((b, i) => (
                          <div
                            key={i}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                          >
                            <span className="text-[11px] text-slate-400 truncate max-w-[85px]">
                              {b.benchmarkName}
                            </span>
                            <span className="text-xs font-mono font-bold text-indigo-300">
                              {b.score}{b.metric}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Pricing (1M Tokens) */}
                  <div className="mt-3 flex items-center justify-between text-xs p-2 rounded-xl bg-slate-900/40 border border-slate-800">
                    <span className="flex items-center gap-1 text-slate-400 text-[11px]">
                      <DollarSign size={12} className="text-emerald-400" />
                      <span>Pricing (Input / Output 1M)</span>
                    </span>
                    <span className="font-mono text-slate-200 font-semibold">
                      ${model.pricing?.inputPer1M || 0} / ${model.pricing?.outputPer1M || 0}
                    </span>
                  </div>
                </div>

                {/* Footer links */}
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  {model.huggingFaceUrl ? (
                    <a
                      href={model.huggingFaceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-400 hover:underline flex items-center gap-1 text-[11px]"
                    >
                      <span>Hugging Face</span>
                      <ExternalLink size={11} />
                    </a>
                  ) : <span />}
                  <a
                    href={model.officialAnnouncementUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-400 hover:underline flex items-center gap-1 text-[11px]"
                  >
                    <span>Announcement</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Side-by-side Model Comparison Modal */}
      {showComparisonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel w-full max-w-4xl max-h-[85vh] rounded-3xl p-6 overflow-y-auto border border-slate-700 bg-slate-900/95 shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="text-indigo-400" />
                <h2 className="text-xl font-bold text-white">Side-by-Side Model Comparison</h2>
              </div>
              <button
                onClick={() => setShowComparisonModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="py-3 px-4 font-semibold text-slate-400 font-mono uppercase">Metric</th>
                    {comparisonModels.map((m) => (
                      <th key={m._id} className="py-3 px-4 font-bold text-white text-sm">
                        {m.name}
                        <div className="text-[10px] font-mono text-indigo-400 font-normal">{m.developer}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Context Window</td>
                    {comparisonModels.map((m) => (
                      <td key={m._id} className="py-3 px-4 text-slate-200">{m.contextWindow}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">License</td>
                    {comparisonModels.map((m) => (
                      <td key={m._id} className="py-3 px-4 text-emerald-400">{m.license}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Input Price / 1M</td>
                    {comparisonModels.map((m) => (
                      <td key={m._id} className="py-3 px-4 text-slate-200">${m.pricing?.inputPer1M}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Output Price / 1M</td>
                    {comparisonModels.map((m) => (
                      <td key={m._id} className="py-3 px-4 text-slate-200">${m.pricing?.outputPer1M}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 text-slate-400">Key Benchmarks</td>
                    {comparisonModels.map((m) => (
                      <td key={m._id} className="py-3 px-4">
                        <div className="space-y-1">
                          {m.benchmarks?.map((b, idx) => (
                            <div key={idx} className="text-[11px]">
                              <span className="text-slate-400">{b.benchmarkName}: </span>
                              <span className="text-indigo-300 font-bold">{b.score}{b.metric}</span>
                            </div>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
