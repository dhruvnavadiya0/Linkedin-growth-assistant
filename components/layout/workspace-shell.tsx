'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import {
  Briefcase,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquarePlus,
  PenTool,
  Settings,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface WorkspaceShellProps {
  userEmail: string | null;
  workspaceName: string;
  activeProfileName: string | null;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/business', label: 'Business Profile', icon: Briefcase },
  { href: '/audiences', label: 'Audience Finder', icon: Target },
  { href: '/content', label: 'Content Studio', icon: PenTool },
  { href: '/outreach', label: 'Outreach Assistant', icon: MessageSquarePlus },
  { href: '/prospects', label: 'Prospects', icon: Users },
  { href: '/drafts', label: 'Draft Library', icon: FileText },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function WorkspaceShell({
  userEmail,
  workspaceName,
  activeProfileName,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 px-3 py-4">
      <div className="space-y-5">
        <div className="flex items-center justify-between px-2">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 leading-tight">
                Prospect Studio
              </div>
              <div className="text-[11px] text-slate-500 truncate max-w-[140px]">
                {workspaceName}
              </div>
            </div>
          </Link>
          <button
            type="button"
            className="lg:hidden rounded-md p-1 text-slate-500 hover:bg-slate-100"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Active Business
          </div>
          <div className="mt-0.5 truncate text-xs font-medium text-slate-800">
            {activeProfileName ?? 'No profile selected'}
          </div>
          {!activeProfileName && (
            <Link
              href="/business"
              className="mt-1 inline-block text-[11px] font-medium text-indigo-600 hover:underline"
            >
              Set up profile →
            </Link>
          )}
        </div>

        <nav className="space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                )}
              >
                <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-indigo-600' : 'text-slate-400')} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-200 pt-3 px-1">
        <Badge variant="teal" className="w-full justify-center py-1 text-[11px]">
          Manual LinkedIn Workflow
        </Badge>
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="truncate text-xs text-slate-500" title={userEmail ?? undefined}>
            {userEmail ?? 'Authenticated'}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Main area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold text-slate-900">Prospect Studio</span>
          <div className="w-8" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
