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
import { ArrowRight, CheckCircle2, PenTool, Target } from 'lucide-react';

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

  return (
    <div className="space-y-6">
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

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Total Saved Prospects</CardDescription>
            <CardTitle className="text-2xl">{metrics.totalProspects}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-500">
            Active workspace pipeline
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Ever Contacted</CardDescription>
            <CardTitle className="text-2xl">{metrics.everContacted}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-500">
            Lifetime manually logged contacts
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Ever Replied ({days}d cohort rate)</CardDescription>
            <CardTitle className="text-2xl">
              {metrics.everReplied}{' '}
              <span className="text-sm font-normal text-teal-700">
                ({metrics.cohortReplyRateDisplay})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-500">
            Based on {metrics.cohortContactedCount} contacted in last {days}d
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Meetings Booked ({days}d cohort)</CardDescription>
            <CardTitle className="text-2xl">
              {metrics.everMeetingBooked}{' '}
              <span className="text-sm font-normal text-indigo-700">
                ({metrics.cohortMeetingRateDisplay})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-500">
            Manually recorded outcomes
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Activity Chart */}
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Manual Outreach Activity (Asia/Kolkata)</CardTitle>
              <CardDescription>
                First-reached stage transitions recorded per day
              </CardDescription>
            </div>
            <div className="flex gap-1">
              {([7, 14, 30] as const).map((d) => (
                <Button
                  key={d}
                  size="sm"
                  variant={days === d ? 'primary' : 'outline'}
                  disabled={loadingPeriod}
                  onClick={() => void changePeriod(d)}
                >
                  {d}d
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.activitySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickFormatter={(v: string) => v.slice(5)}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar dataKey="contacted" name="Contacted" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="replied" name="Replied" fill="#0d9488" radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey="meeting_booked"
                    name="Meeting Booked"
                    fill="#f59e0b"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Current Stage Distribution + Shortcuts */}
        <div className="lg:col-span-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Current Stage Pipeline</CardTitle>
              <CardDescription>Mutually exclusive current stage counts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {PROSPECT_STATUSES.map((status) => (
                <div key={status} className="flex items-center justify-between">
                  <span className="font-medium text-slate-700">
                    {PROSPECT_STATUS_LABELS[status]}
                  </span>
                  <Badge variant="slate">{metrics.currentStageCounts[status]}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Link href="/audiences">
                <Button variant="outline" className="w-full justify-start">
                  <Target className="h-4 w-4 text-indigo-600" />
                  Find Target Audiences
                </Button>
              </Link>
              <Link href="/content">
                <Button variant="outline" className="w-full justify-start">
                  <PenTool className="h-4 w-4 text-teal-600" />
                  Draft LinkedIn Post
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Follow-up Reminders */}
      <Card>
        <CardHeader>
          <CardTitle>Follow-up Reminders ({openTasks.length} open)</CardTitle>
          <CardDescription>
            Internal reminders only. Complete outreach manually on LinkedIn, then mark done here.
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
