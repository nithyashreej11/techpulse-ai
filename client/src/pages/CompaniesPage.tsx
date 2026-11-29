import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Company } from '../types';
import {
  Building2,
  ExternalLink,
  Search,
  Sparkles,
  BookOpen,
  Briefcase,
  Layers,
  MapPin,
  Calendar
} from 'lucide-react';

export const CompaniesPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await api.get('/companies', { params: { search: search.trim() || undefined } });
        if (res.data.success) {
          setCompanies(res.data.companies);
        }
      } catch (err) {
        console.error('Error fetching companies:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, [search]);

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Building2 className="text-cyan-400" />
            <span>Tech Company Intelligence</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            Engineering architectures, frontier AI initiatives, official engineering blogs, and career portals.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search companies or AI areas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {companies.map((c) => (
            <div
              key={c._id}
              className="glass-panel glass-panel-hover rounded-3xl p-6 border border-slate-800 flex flex-col justify-between space-y-4"
            >
              <div>
                {/* Header: Name and HQ */}
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-white">{c.name}</h2>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                      <span className="flex items-center gap-1">
                        <MapPin size={12} className="text-cyan-400" />
                        <span>{c.headquarters}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-mono">
                        <Calendar size={12} />
                        <span>Founded {c.foundedYear}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs md:text-sm text-slate-300 mt-3 leading-relaxed">
                  {c.overview}
                </p>

                {/* AI Initiatives */}
                <div className="mt-4 p-3 rounded-2xl bg-cyan-950/20 border border-cyan-900/30">
                  <span className="text-xs font-mono uppercase text-cyan-300 font-semibold flex items-center gap-1">
                    <Sparkles size={13} />
                    <span>Key AI Initiatives</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {c.aiInitiatives.map((ai, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-lg text-[11px] bg-slate-900 text-cyan-200 border border-cyan-800/40"
                      >
                        {ai}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Engineering Areas */}
                <div className="mt-3">
                  <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold tracking-wider">
                    Core Engineering Areas
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {c.engineeringAreas.map((area, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-lg text-[11px] bg-slate-850 text-slate-300 border border-slate-750"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Links */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <a
                  href={c.engineeringBlogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-200 border border-slate-750 transition-colors"
                >
                  <BookOpen size={13} className="text-cyan-400" />
                  <span>Engineering Blog</span>
                  <ExternalLink size={11} className="text-slate-400" />
                </a>

                <a
                  href={c.careersPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-medium transition-colors"
                >
                  <Briefcase size={13} />
                  <span>Official Careers</span>
                  <ExternalLink size={11} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
