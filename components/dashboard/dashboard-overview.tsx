'use client';

import * as React from 'react';
import Link from 'next/link';
import type { DashboardMetrics } from '@/lib/domain/metrics';
import { PROSPECT_STATUSES, PROSPECT_STATUS_LABELS } from '@/lib/domain/prospects';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, CheckCircle2, Users, Send, MessagesSquare, CalendarCheck, ListChecks } from 'lucide-react';

const colors = {
  new: '#8970bb',
  contacted: '#e6754a',
  replied: '#298a78',
  meeting_booked: '#e6a122',
  closed: '#573754',
};

const dateLabel = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', timeZone: 'UTC',
});

interface FollowUpItem {
  id: string;
  due_at: string;
  note: string | null;
  completed_at: string | null;
  prospects: { full_name: string; company: string; status: string } | null;
}

interface DashboardOverviewProps {
  initialMetrics: DashboardMetrics;
  initialTasks: FollowUpItem[];
  hasProfile: boolean;
}

export function DashboardOverview({
  initialMetrics,
  initialTasks,
  hasProfile,
}: DashboardOverviewProps) {
  const [metrics, setMetrics] = React.useState(initialMetrics);
  const [tasks, setTasks] = React.useState(initialTasks);
  const [days, setDays] = React.useState<7 | 14 | 30>(14);
  const [loadingPeriod, setLoadingPeriod] = React.useState(false);

  async function changePeriod(nextDays: 7 | 14 | 30) {
    setDays(nextDays);
    setLoadingPeriod(true);
    try {
      const res = await fetch(`/api/dashboard?days=${nextDays}`);
      if (res.ok) {
        const data = await res.json();
        setMetrics(data.metrics);
      }
    } finally {
      setLoadingPeriod(false);
    }
  }

  async function toggleTask(task: FollowUpItem) {
    const res = await fetch('/api/follow-ups', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: task.id,
        completed: !task.completed_at,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, completed_at: data.task.completed_at } : t
        )
      );
    }
  }

  const openTasks = tasks.filter((t) => !t.completed_at);
  const nowMs = Date.now();
  const summary = [
    { label: 'Total prospects', value: metrics.totalProspects, detail: 'In your pipeline', icon: Users, tint: 'bg-[#e8e0f8] text-[#49306b]' },
    { label: 'Contacted', value: metrics.everContacted, detail: 'All-time contacts', icon: Send, tint: 'bg-[#ffdfcc] text-[#803d20]' },
    { label: 'Replies', value: metrics.everReplied, detail: `${metrics.cohortReplyRateDisplay} reply rate · ${days}d`, icon: MessagesSquare, tint: 'bg-[#d3efe5] text-[#165a50]' },
    { label: 'Meetings booked', value: metrics.everMeetingBooked, detail: `${metrics.cohortMeetingRateDisplay} booking rate · ${days}d`, icon: CalendarCheck, tint: 'bg-[#ffedb9] text-[#6a4813]' },
  ];
  const hasActivity = metrics.activitySeries.some(row => row.contacted || row.replied || row.meeting_booked);

  return (
    <div className="space-y-5">
      {!hasProfile && (
        <Card className="border-indigo-200 bg-indigo-50/60">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div>
              <div className="text-sm font-semibold text-indigo-950">
                Start by setting up your Business Profile
              </div>
              <p className="text-xs text-indigo-800">
                Audience Finder, Content Studio, and Outreach Assistant use your saved business context.
              </p>
            </div>
            <Link href="/business">
              <Button size="sm">
                Create Business Profile <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {summary.map(({ label, value, detail, icon: Icon, tint }) => (
          <Card key={label} className={`rounded-2xl border-0 p-3 shadow-none sm:p-4 xl:p-5 ${tint}`}>
            <div className="flex min-h-8 items-center gap-2 text-[13px] max-[370px]:flex-col max-[370px]:items-start font-semibold xl:text-sm">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/60"><Icon size={17}/></span>
              {label}
            </div>
            <div className="mt-3 text-[36px] leading-10 text-slate-900 font-medium tracking-tight tabular-nums">{value}</div>
            <div className="mt-1 text-xs text-slate-700">{detail}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Outreach activity</CardTitle>
            <div className="flex rounded-lg bg-slate-100 p-1">
              {([7, 14, 30] as const).map(d => (
                <button type="button" key={d} aria-pressed={days === d} disabled={loadingPeriod}
                  onClick={() => void changePeriod(d)}
                  className="rounded-md px-3 py-1 text-xs font-medium text-slate-600 hover:text-indigo-700 aria-pressed:bg-white aria-pressed:text-indigo-600 aria-pressed:shadow-sm">
                  {d}d
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
              {(['contacted', 'replied', 'meeting_booked'] as const).map(key => (
                <span key={key} className="flex items-center gap-2">
                  <span className="size-2.5 rounded-[3px]" style={{backgroundColor: colors[key]}}/>
                  {PROSPECT_STATUS_LABELS[key]}
                </span>
              ))}
            </div>
            <div className="relative h-[182px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.activitySeries} margin={{top: 7, right: 5, bottom: 0, left: 0}}>
                  <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#e5e0d9"/>
                  <XAxis dataKey="date" axisLine={{stroke:'#e5e0d9'}} tickLine={false} tickMargin={10}
                    tick={{ fontSize: 11, fill: '#706675' }} interval="preserveStartEnd" minTickGap={15}
                    tickFormatter={(v: string) => dateLabel.format(new Date(v))}/>
                  <YAxis width={30} axisLine={false} tickLine={false} allowDecimals={false}
                    domain={[0, hasActivity ? 'auto' : 4]} tick={{ fontSize: 11, fill: '#706675' }}/>
                  <Tooltip cursor={{fill:'#f4eef9'}} contentStyle={{borderRadius: 10, fontSize: 12}}/>
                  {(['contacted', 'replied', 'meeting_booked'] as const).map(key => (
                    <Bar key={key} dataKey={key} name={PROSPECT_STATUS_LABELS[key]} fill={colors[key]}
                      radius={[3,3,0,0]} isAnimationActive={false}/>
                  ))}
                </BarChart>
              </ResponsiveContainer>
              {!hasActivity && (
                <span className="pointer-events-none absolute inset-x-0 top-[42%] mx-auto w-fit -translate-y-1/2 bg-white px-3 py-2 text-[13px] font-medium text-slate-500">
                  No outreach recorded yet
                </span>
              )}
            </div>
            <p className="mt-3 text-xs text-slate-500">Daily activity in Asia/Kolkata · Rates based on {metrics.cohortContactedCount} first contacted in {days} days</p>
          </CardContent>
        </Card>

        <Card className="@container">
          <CardHeader>
            <CardTitle>Prospect pipeline</CardTitle>
            <CardDescription>Prospects by current stage</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-evenly gap-5 @min-[330px]:min-h-56 @min-[330px]:flex-row">
            <div className="relative w-[106px] shrink-0 @min-[330px]:w-[42%] max-w-[180px]">
              <svg viewBox="0 0 120 120" aria-hidden="true" className="-rotate-90 fill-none stroke-[12]">
                <circle cx="60" cy="60" r="52" stroke="#f0ede9"/>
                {metrics.totalProspects > 0 && PROSPECT_STATUSES.map((key, index) => {
                  const percent = 100 / metrics.totalProspects;
                  const start = PROSPECT_STATUSES.slice(0, index).reduce((sum, k) => sum + metrics.currentStageCounts[k], 0);
                  return <circle key={key} cx="60" cy="60" r="52" pathLength="100" stroke={colors[key]}
                    strokeDasharray={`${percent * metrics.currentStageCounts[key]} 100`} strokeDashoffset={-percent * start}/>;
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <strong className="text-3xl font-semibold">{metrics.totalProspects}</strong>
                <span className="text-xs text-slate-500">Total</span>
              </div>
            </div>
            <div className="w-full space-y-2.5 text-[13px] @min-[330px]:space-y-4">
              {PROSPECT_STATUSES.map(key => (
                <div key={key} className="flex items-center gap-2">
                  <span className="size-2.5 shrink-0 rounded-full" style={{backgroundColor: colors[key]}}/>
                  <span className="text-slate-600">{PROSPECT_STATUS_LABELS[key]}</span>
                  <strong className="ml-auto font-semibold">{metrics.currentStageCounts[key]}</strong>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      {/* Follow-up Reminders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ListChecks size={19} className="text-indigo-600"/> Follow-up reminders <Badge variant="indigo">{openTasks.length} open</Badge></CardTitle>
          <CardDescription>
            Follow up manually on LinkedIn, then mark each reminder done.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {openTasks.length === 0 ? (
            <p className="py-4 text-sm text-slate-500">
              No open follow-up reminders. Add one from the Prospects page.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {openTasks.map((t) => {
                const overdue = new Date(t.due_at).getTime() <= nowMs;
                return (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">
                        {t.prospects?.full_name ?? 'Prospect'}{' '}
                        <span className="font-normal text-slate-500">
                          · {t.prospects?.company}
                        </span>
                      </div>
                      <div className="text-slate-600 mt-0.5">
                        {t.note || 'Scheduled follow-up'} · Due{' '}
                        {new Date(t.due_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={overdue ? 'rose' : 'amber'}>
                        {overdue ? 'Overdue' : 'Upcoming'}
                      </Badge>
                      <Button size="sm" variant="outline" onClick={() => void toggleTask(t)}>
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                        Mark Done
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
