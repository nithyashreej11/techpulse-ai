import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Newspaper, GraduationCap, Bot, BookmarkCheck } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const items = [
    { to: '/', label: 'Home', icon: LayoutDashboard },
    { to: '/news', label: 'News', icon: Newspaper },
    { to: '/hub', label: 'Hub', icon: GraduationCap },
    { to: '/chat', label: 'AI Chat', icon: Bot },
    { to: '/pkm', label: 'Saved', icon: BookmarkCheck }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#090d16]/95 backdrop-blur-xl border-t border-slate-800/90 px-3 py-2">
      <div className="flex items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
                  isActive
                    ? 'text-indigo-400 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Icon size={20} />
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
