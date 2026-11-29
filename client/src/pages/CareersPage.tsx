import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { JobOpportunity } from '../types';
import {
  Briefcase,
  MapPin,
  ExternalLink,
  Search,
  CheckCircle2,
  Calendar,
  Sparkles,
  ShieldCheck,
  Building
} from 'lucide-react';

export const CareersPage: React.FC = () => {
  const [jobs, setJobs] = useState<JobOpportunity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [selectedExp, setSelectedExp] = useState<string>('All');
  const [search, setSearch] = useState<string>('');

  const roles = ['All', 'AI/ML', 'Backend', 'Full-Stack', 'Software Engineering', 'GenAI', 'Cloud & DevOps'];
  const locations = ['All', 'Bengaluru', 'Hyderabad', 'Remote', 'India'];
  const experienceLevels = ['All', 'Entry-Level / Graduate', 'Internship', '1-3 Years'];

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const params: any = {};
        if (selectedRole !== 'All') params.roleCategory = selectedRole;
        if (selectedLocation !== 'All') params.location = selectedLocation;
        if (selectedExp !== 'All') params.experienceLevel = selectedExp;
        if (search.trim()) params.search = search.trim();

        const res = await api.get('/careers', { params });
        if (res.data.success) {
          setJobs(res.data.jobs);
        }
      } catch (err) {
        console.error('Error fetching jobs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [selectedRole, selectedLocation, selectedExp, search]);

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Briefcase className="text-emerald-400" />
          <span>Career Intelligence (India Tech Opportunities)</span>
        </h1>
        <p className="text-xs md:text-sm text-slate-400 mt-1">
          Verified software engineering, AI/ML, and graduate opportunities focused on Bengaluru, Hyderabad, and Remote India.
        </p>
      </div>

      {/* Filter Row */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search company, job title, or specific tech stack (e.g. Python, CUDA, Distributed Systems)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs md:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-slate-400 font-mono text-[11px] font-semibold">Role:</span>
          {roles.map((r) => (
            <button
              key={r}
              onClick={() => setSelectedRole(r)}
              className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                selectedRole === r
                  ? 'bg-emerald-600 text-white font-medium shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {r}
            </button>
          ))}

          <span className="text-slate-400 font-mono text-[11px] font-semibold ml-2">Location:</span>
          {locations.map((loc) => (
            <button
              key={loc}
              onClick={() => setSelectedLocation(loc)}
              className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${
                selectedLocation === loc
                  ? 'bg-cyan-600 text-white font-medium shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
      </div>

      {/* Job Cards Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="glass-panel text-center py-12 rounded-3xl border border-slate-800">
          <p className="text-sm text-slate-300">No active job openings found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="glass-panel glass-panel-hover rounded-3xl p-5 md:p-6 border border-slate-800 flex flex-col justify-between space-y-4"
            >
              <div>
                {/* Header: Company & Verified badge */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 font-mono flex items-center gap-1.5">
                      <Building size={13} className="text-indigo-400" />
                      <span>{job.company}</span>
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1 leading-snug">{job.title}</h3>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1 shrink-0">
                    <ShieldCheck size={12} />
                    <span>Verified Official</span>
                  </span>
                </div>

                {/* Location & Experience Badges */}
                <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
                  <span className="flex items-center gap-1 text-slate-300 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                    <MapPin size={12} className="text-cyan-400" />
                    <span>{job.location}</span>
                  </span>
                  <span className="text-indigo-300 bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-900/60">
                    {job.workplaceType}
                  </span>
                  <span className="text-amber-300 bg-amber-950/60 px-2.5 py-1 rounded-lg border border-amber-900/60 font-mono text-[11px]">
                    {job.experienceLevel}
                  </span>
                </div>

                {/* Eligibility Description */}
                <div className="mt-3.5 text-xs text-slate-300">
                  <span className="font-semibold text-slate-200">Eligibility: </span>
                  <span>{job.eligibility}</span>
                </div>

                {/* Required Skills */}
                <div className="mt-3">
                  <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold tracking-wider">
                    Required Skills
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {job.requiredSkills.map((skill, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md text-[11px] bg-slate-900 text-slate-200 border border-slate-800 font-mono"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer: Application Link */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-[11px] font-mono text-slate-500">
                  Deadline: {job.applicationDeadline || 'Rolling Admissions'}
                </span>

                <a
                  href={job.officialApplicationLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 transition-all"
                >
                  <span>Apply on Official Portal</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
