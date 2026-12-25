'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BriefcaseBusiness, FileText, LayoutDashboard, Menu, MessagesSquare,
  PenLine, Settings, Target, Users, X, Building2, ChevronRight, CalendarDays,
} from 'lucide-react';

interface WorkspaceShellProps {
  workspaceName: string;
  activeProfileId: string | null;
  activeProfileName: string | null;
  profiles: Array<{ id: string; name: string }>;
  children: React.ReactNode;
}

const groups = [
  { title: 'Workspace', links: [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/business', label: 'Business Profile', icon: BriefcaseBusiness },
  ] },
  { title: 'Growth tools', links: [
    { href: '/audiences', label: 'Audience Finder', icon: Target },
    { href: '/content', label: 'Content Studio', icon: PenLine },
    { href: '/outreach', label: 'Outreach Assistant', icon: MessagesSquare },
  ] },
  { title: 'Manage', links: [
    { href: '/prospects', label: 'Prospects', icon: Users },
    { href: '/drafts', label: 'Draft Library', icon: FileText },
    { href: '/settings', label: 'Settings', icon: Settings },
  ] },
];

export function WorkspaceShell({
  workspaceName,
  activeProfileId,
  activeProfileName,
  profiles,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [switching, setSwitching] = React.useState(false);

  async function handleSwitchProfile(nextId: string) {
    if (!nextId || nextId === activeProfileId) return;
    setSwitching(true);
    try {
      await fetch('/api/business-profiles/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: nextId }),
      });
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }
  const current = groups.flatMap(group => group.links)
    .find(item => pathname === item.href || pathname.startsWith(item.href + '/'));
  const date = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata', weekday: 'long', month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date());

  const sidebar = (
    <div className="flex h-full flex-col overflow-y-auto bg-[#fffdf8] border-r border-slate-200 px-4 text-slate-900">
      <div className="flex min-h-20 items-center justify-between px-2">
        <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 font-display text-[20px] font-semibold tracking-tight">
          <svg aria-hidden="true" viewBox="0 0 36 36" width="34" height="34">
            <path fill="#7956bc" d="M18 18C5 18 0 13 0 0c13 0 18 5 18 18Z"/>
            <path fill="#f87544" d="M18 18C18 5 23 0 36 0c0 13-5 18-18 18Z"/>
            <path fill="#227e6b" d="M18 18c13 0 18 5 18 18-13 0-18-5-18-18Z"/>
            <circle cx="8" cy="28" r="8" fill="#f6b83f"/>
          </svg>
          Prospect Studio
        </Link>
        <button className="lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={20}/></button>
      </div>

      <nav className="space-y-7 pt-5 pb-8" aria-label="Main navigation">
        {groups.map(group => (
          <div key={group.title} className="space-y-1">
            <div className="mb-2.5 px-3 text-[10.5px] font-semibold uppercase tracking-[.13em] text-slate-500">{group.title}</div>
            {group.links.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} aria-current={current?.href === href ? 'page' : undefined}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-[#eee8f5] aria-[current=page]:bg-[#382749] aria-[current=page]:text-white">
                <Icon size={18} strokeWidth={1.8}/>{label}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      <div className="mt-auto border-t border-slate-200 px-2 py-5">
        <div className="flex items-start gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#fbdcc9] text-[#90432b]"><Building2 size={19}/></div>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-slate-500">Active business</div>
            {profiles.length > 1 ? (
              <select
                aria-label="Switch active business"
                disabled={switching}
                value={activeProfileId ?? ''}
                onChange={(e) => void handleSwitchProfile(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-[12px] font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            ) : activeProfileName ? (
              <div className="mt-1 text-[13px] font-medium break-words">{activeProfileName}</div>
            ) : (
              <Link href="/business" onClick={() => setMobileOpen(false)} className="text-sm underline">Set up profile</Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 lg:block">{sidebar}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)}/>
          <div className="relative w-68 max-w-[90vw]">{sidebar}</div>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-[#fffdf8]">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 text-[13px] text-slate-500 sm:px-6 xl:px-9">
            <button className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={21}/></button>
            <span className="font-semibold text-slate-900 lg:hidden">Prospect Studio</span>
            <Building2 size={17} className="hidden lg:block"/>
            <span className="hidden truncate lg:block">{activeProfileName ?? workspaceName}</span>
            <ChevronRight size={15} className="hidden text-slate-400 lg:block"/>
            <span className="hidden font-medium text-slate-900 lg:block">{current?.label}</span>
            <span className="ml-auto hidden items-center gap-2 sm:flex"><CalendarDays size={16}/>{date}</span>
            <span className="ml-auto flex items-center gap-2 text-xs font-medium text-slate-600 sm:ml-2 sm:border-l sm:border-slate-200 sm:pl-5">
              <span className="rounded-[3px] bg-[#0a66c2] px-1 font-bold text-white">in</span> Manual workflow
            </span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 xl:px-9 xl:py-7">{children}</main>
      </div>
    </div>
  );
}
