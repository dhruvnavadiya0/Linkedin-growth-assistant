'use client';

import * as React from 'react';
import type { Database, ProspectStatus } from '@/lib/db/database.types';
import {
  PROSPECT_STATUSES,
  PROSPECT_STATUS_LABELS,
  isForwardTransition,
} from '@/lib/domain/prospects';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { CalendarClock, Columns3, List, Search } from 'lucide-react';

type Prospect = Database['public']['Tables']['prospects']['Row'];
type AudienceSegment = Database['public']['Tables']['audience_segments']['Row'];
type ProspectEvent = Database['public']['Tables']['prospect_events']['Row'];
type FollowUpTask = Database['public']['Tables']['follow_up_tasks']['Row'];

interface ProspectsBoardProps {
  initialProspects: Prospect[];
  segments: AudienceSegment[];
}

const STATUS_BADGE: Record<ProspectStatus, 'slate' | 'indigo' | 'teal' | 'amber' | 'rose'> = {
  new: 'slate',
  contacted: 'indigo',
  replied: 'teal',
  meeting_booked: 'amber',
  closed: 'rose',
};

export function ProspectsBoard({ initialProspects, segments }: ProspectsBoardProps) {
  const [prospects, setProspects] = React.useState(initialProspects);
  const [view, setView] = React.useState<'list' | 'kanban'>('list');
  const [search, setSearch] = React.useState('');
  const [stageFilter, setStageFilter] = React.useState<string>('all');
  const [segmentFilter, setSegmentFilter] = React.useState<string>('all');

  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialProspects[0]?.id ?? null
  );
  const [events, setEvents] = React.useState<ProspectEvent[]>([]);
  const [tasks, setTasks] = React.useState<FollowUpTask[]>([]);
  const [loadingDetail, setLoadingDetail] = React.useState(false);

  const [transitionNote, setTransitionNote] = React.useState('');
  const [followUpDate, setFollowUpDate] = React.useState('');
  const [followUpNote, setFollowUpNote] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const selectedProspect = prospects.find((p) => p.id === selectedId) ?? null;

  const filtered = React.useMemo(() => {
    return prospects.filter((p) => {
      if (stageFilter !== 'all' && p.status !== stageFilter) return false;
      if (segmentFilter !== 'all' && p.audience_segment_id !== segmentFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.full_name.toLowerCase().includes(q) ||
          p.company.toLowerCase().includes(q) ||
          p.job_title.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [prospects, stageFilter, segmentFilter, search]);

  React.useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoadingDetail(true);
    fetch(`/api/prospects/${selectedId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setEvents(data.events ?? []);
        setTasks(data.tasks ?? []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingDetail(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId]);

  async function handleTransition(prospect: Prospect, nextStatus: ProspectStatus) {
    if (prospect.status === nextStatus) return;
    const forward = isForwardTransition(prospect.status, nextStatus);
    if (!forward && transitionNote.trim().length < 3) {
      setError('Backward status correction requires a reason note (min 3 characters).');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/prospects/${prospect.id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nextStatus,
          note: transitionNote.trim() || `Marked ${PROSPECT_STATUS_LABELS[nextStatus]}`,
          isCorrection: !forward,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to update status');
        return;
      }
      setProspects((prev) =>
        prev.map((p) => (p.id === prospect.id ? data.prospect : p))
      );
      setTransitionNote('');
      if (selectedId === prospect.id) {
        const detail = await fetch(`/api/prospects/${prospect.id}`).then((r) => r.json());
        setEvents(detail.events ?? []);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleAddFollowUp(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProspect || !followUpDate) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/follow-ups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prospectId: selectedProspect.id,
          dueAt: new Date(followUpDate).toISOString(),
          note: followUpNote.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to schedule follow-up');
        return;
      }
      setTasks((prev) => [...prev, data.task]);
      setFollowUpDate('');
      setFollowUpNote('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0 flex-1 basis-full xl:basis-0">
          <div className="relative w-full sm:min-w-[200px] sm:flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="Search name, role, company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="h-9 w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-3 text-sm"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
          >
            <option value="all">All stages</option>
            {PROSPECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {PROSPECT_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <select
            className="h-9 w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-3 text-sm"
            value={segmentFilter}
            onChange={(e) => setSegmentFilter(e.target.value)}
          >
            <option value="all">All segments</option>
            {segments.map((seg) => (
              <option key={seg.id} value={seg.id}>
                {seg.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setView('list')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
              view === 'list' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
            }`}
          >
            <List className="h-3.5 w-3.5" /> List
          </button>
          <button
            type="button"
            onClick={() => setView('kanban')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
              view === 'kanban' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" /> Kanban
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      {view === 'kanban' ? (
        <div className="grid gap-4 md:grid-cols-5">
          {PROSPECT_STATUSES.map((status) => {
            const colProspects = filtered.filter((p) => p.status === status);
            return (
              <div
                key={status}
                className="rounded-xl border border-slate-200 bg-slate-100/70 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    {PROSPECT_STATUS_LABELS[status]}
                  </span>
                  <Badge variant={STATUS_BADGE[status]}>{colProspects.length}</Badge>
                </div>
                <div className="space-y-2">
                  {colProspects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedId(p.id)}
                      className={`w-full rounded-lg border bg-white p-2.5 text-left text-xs shadow-xs cursor-pointer ${
                        selectedId === p.id ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-200'
                      }`}
                    >
                      <div className="font-semibold text-slate-900">{p.full_name}</div>
                      <div className="text-slate-500 truncate">
                        {p.job_title} · {p.company}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {view === 'list' && (
          <div className="lg:col-span-7">
            <Card>
              <CardHeader>
                <CardTitle>Prospects ({filtered.length})</CardTitle>
                <CardDescription>
                  Click a prospect to inspect timeline, update stage manually, or add a follow-up reminder.
                </CardDescription>
              </CardHeader>
              <CardContent className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No prospects match your filters.
                  </p>
                ) : (
                  filtered.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => setSelectedId(p.id)}
                      className={`flex flex-wrap items-center justify-between gap-3 py-3 px-2 rounded-lg cursor-pointer ${
                        selectedId === p.id ? 'bg-indigo-50/50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {p.full_name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {p.job_title} at {p.company}
                        </div>
                      </div>
                      <Badge variant={STATUS_BADGE[p.status]}>
                        {PROSPECT_STATUS_LABELS[p.status]}
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Detail Panel */}
        <div className={view === 'list' ? 'lg:col-span-5' : 'lg:col-span-12'}>
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedProspect ? selectedProspect.full_name : 'Prospect Details'}
              </CardTitle>
              <CardDescription>
                {selectedProspect
                  ? `${selectedProspect.job_title} at ${selectedProspect.company}`
                  : 'Select a prospect to view details and record manual progress.'}
              </CardDescription>
            </CardHeader>
            {selectedProspect && (
              <CardContent className="space-y-5 text-xs">
                <div>
                  <div className="font-semibold text-slate-700 mb-1">Supplied Notes</div>
                  <p className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-700">
                    {selectedProspect.supplied_notes || 'No notes recorded.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="font-semibold text-slate-700">Manual Stage Update</div>
                  <Input
                    placeholder="Optional note (required for backward correction)"
                    value={transitionNote}
                    onChange={(e) => setTransitionNote(e.target.value)}
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {PROSPECT_STATUSES.map((s) => (
                      <Button
                        key={s}
                        size="sm"
                        variant={selectedProspect.status === s ? 'primary' : 'outline'}
                        disabled={busy || selectedProspect.status === s}
                        onClick={() => void handleTransition(selectedProspect, s)}
                      >
                        {PROSPECT_STATUS_LABELS[s]}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5 text-indigo-600" />
                    Schedule Follow-up Reminder
                  </div>
                  <form onSubmit={handleAddFollowUp} className="flex flex-wrap gap-2">
                    <Input
                      type="datetime-local"
                      required
                      className="w-auto flex-1"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                    />
                    <Input
                      placeholder="Reminder note..."
                      className="flex-1"
                      value={followUpNote}
                      onChange={(e) => setFollowUpNote(e.target.value)}
                    />
                    <Button type="submit" size="sm" disabled={busy}>
                      Add
                    </Button>
                  </form>
                  {tasks.length > 0 && (
                    <ul className="space-y-1 pt-1">
                      {tasks.map((t) => (
                        <li
                          key={t.id}
                          className="flex items-center justify-between rounded border border-slate-200 px-2 py-1"
                        >
                          <span className={t.completed_at ? 'line-through text-slate-400' : 'text-slate-700'}>
                            {t.note || 'Follow-up'} · {new Date(t.due_at).toLocaleDateString()}
                          </span>
                          <Badge variant={t.completed_at ? 'teal' : 'amber'}>
                            {t.completed_at ? 'Done' : 'Open'}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="font-semibold text-slate-700">
                    Interaction History {loadingDetail ? '(loading...)' : `(${events.length})`}
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {events.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-medium text-slate-700">
                            {ev.previous_status ? `${ev.previous_status} → ` : ''}
                            {ev.next_status}
                          </span>
                          <span>{new Date(ev.occurred_at).toLocaleDateString()}</span>
                        </div>
                        {ev.note && <p className="text-slate-600 mt-0.5">{ev.note}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
