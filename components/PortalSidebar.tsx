'use client';

import { useState } from 'react';
import { cx } from './ui';

export type PortalNavGroup = {
  label: string;
  items: { id: string; label: string; badge?: string; icon?: string }[];
};

const MENU_ICONS: Record<string, string> = {
  overview: '📊',
  news: '📰',
  leads: '🎯',
  plans: '📄',
  team: '👥',
  tdi: '🧮',
  calculator: '🧮',
  scheme: '🎁',
  calendar: '📅',
  marketing: '🎨',
  insights: '📈',
  profile: '👤',
  portfolio: '🌐',
  feedback: '💬',
  billing: '💳',
  'exam-overview': '📝',
  'exam-pass': '🎫',
  'exam-history': '📜',
  questions: '❓',
  payments: '💰',
  broadcast: '📣',
  agents: '🧑‍💼',
  health: '🩺',
  rules: '⚙️',
};

function getItemIcon(id: string, explicit?: string): string {
  if (explicit) return explicit;
  return MENU_ICONS[id] || '•';
}

export function PortalSidebar({
  name,
  email,
  photo,
  role,
  groups,
  active,
  onSelect,
}: {
  name?: string | null;
  email?: string | null;
  photo?: string | null;
  role: string;
  groups: PortalNavGroup[];
  active: string;
  onSelect: (id: string) => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const displayName = name || email || 'Account';
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const flatItems = groups.flatMap((g) => g.items);

  return (
    <aside className="w-full shrink-0 md:w-64">
      {/* Mobile Quick Side-by-Side Icon Strip + Expand Toggle */}
      <div className="mb-3 md:hidden">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Workspace Menu
          </span>
          <button
            type="button"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0A4F8A] shadow-xs"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? 'Compact View' : 'All Menus ▾'}
          </button>
        </div>

        {!mobileOpen && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {flatItems.map((item) => {
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className={cx(
                    'flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition cursor-pointer',
                    isActive
                      ? 'border-[#F15A24] bg-[#0A4F8A] text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0A4F8A]/40 hover:text-[#0A4F8A]'
                  )}
                >
                  <span aria-hidden="true">{getItemIcon(item.id, item.icon)}</span>
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Sticky Sidebar & Mobile Expanded View */}
      <div className={cx('rounded-2xl border border-slate-200 bg-white p-3 shadow-sm md:sticky md:top-4', !mobileOpen && 'hidden md:block')}>
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="h-11 w-11 rounded-full object-cover" />
          ) : (
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#0A4F8A] text-sm font-bold text-white">{initials || 'U'}</span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{displayName}</p>
            <p className="truncate text-xs text-slate-500">{role}</p>
          </div>
        </div>

        <nav aria-label={`${role} menu`} className="grid gap-3">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              <div className="grid gap-1">
                {group.items.map((item) => {
                  const isActive = active === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        onSelect(item.id);
                        setMobileOpen(false);
                      }}
                      className={cx(
                        'flex w-full items-center justify-between gap-2 rounded-lg border-l-4 border-transparent px-2.5 py-2 text-left text-sm font-medium transition cursor-pointer',
                        isActive
                          ? 'border-[#F15A24] bg-[#0A4F8A] text-white shadow-xs'
                          : 'text-slate-700 hover:bg-blue-50 hover:text-[#0A4F8A]'
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={cx(
                            'grid h-7 w-7 shrink-0 place-items-center rounded-md text-sm',
                            isActive ? 'bg-white/15' : 'bg-slate-100'
                          )}
                        >
                          {getItemIcon(item.id, item.icon)}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          className={cx(
                            'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                            isActive ? 'bg-[#F15A24] text-white' : 'bg-orange-100 text-[#F15A24]'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
