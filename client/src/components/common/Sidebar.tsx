import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Newspaper,
  Cpu,
  GraduationCap,
  Compass,
  Bot,
  Building2,
  Briefcase,
  BookmarkCheck,
  Search,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, badge: 'Live' },
    { to: '/news', label: 'Daily News Feed', icon: Newspaper },
    { to: '/models', label: 'AI Model Tracker', icon: Cpu, badge: 'R1 / 4o' },
    { to: '/hub', label: 'Technical Learning Hub', icon: GraduationCap },
    { to: '/discovery', label: '5-Min Discovery', icon: Compass, badge: 'Daily' },
    { to: '/chat', label: 'Groq AI Assistant', icon: Bot, badge: '120B' },
    { to: '/companies', label: 'Company Intelligence', icon: Building2 },
    { to: '/careers', label: 'Career Intelligence', icon: Briefcase, badge: 'India' },
    { to: '/search', label: 'Global Search', icon: Search },
    { to: '/pkm', label: 'Saved & Personal Notes', icon: BookmarkCheck }
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-[#090d16] border-r border-slate-800/80 p-4 flex flex-col z-50 transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Header in Drawer */}
        <div className="flex items-center gap-2.5 px-2 py-3 mb-4 md:hidden">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Sparkles size={16} />
          </div>
          <span className="font-bold text-base text-white">TechPulse AI</span>
        </div>

        {/* Navigation Section */}
        <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 px-3 py-1 font-semibold">
          Modules
        </div>

        <nav className="flex-1 space-y-1 mt-1 overflow-y-auto pr-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs md:text-sm font-medium transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600/30 to-indigo-700/10 text-white border border-indigo-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-850/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-slate-700/80">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Career & Focus Profile Card */}
        <div className="mt-auto pt-4 border-t border-slate-800/80">
          <div className="glass-panel p-3 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold text-slate-200">Personalized Track</span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                Active
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 leading-snug">
              CSE (AI & ML) • Bengaluru & Hyderabad Career Pipeline
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
