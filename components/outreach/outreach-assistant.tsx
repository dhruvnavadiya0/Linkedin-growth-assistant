'use client';

import * as React from 'react';
import type { Database } from '@/lib/db/database.types';
import { canCopyDraft, getDraftKindLabel } from '@/lib/domain/drafts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Check, CheckCircle2, Copy, RefreshCw, MailPlus, UserPlus } from 'lucide-react';

type BusinessProfile = Database['public']['Tables']['business_profiles']['Row'];
type AudienceSegment = Database['public']['Tables']['audience_segments']['Row'];
type Prospect = Database['public']['Tables']['prospects']['Row'];
type Draft = Database['public']['Tables']['drafts']['Row'];

interface OutreachAssistantProps {
  profile: BusinessProfile | null;
  segments: AudienceSegment[];
  initialProspects: Prospect[];
  initialDrafts: Draft[];
}

const SEQUENCE_GUIDANCE: Record<string, string> = {
  connection_note: 'Sent manually with your LinkedIn connection request. Keep concise and grounded.',
  opening_message: 'Sent manually after the prospect accepts your connection request.',
  follow_up_1: 'Gentle value-add follow-up if there is no reply after a few days.',
  follow_up_2: 'Polite, low-pressure close with a clear opt-out.',
};

export function OutreachAssistant({
  profile,
  segments,
  initialProspects,
  initialDrafts,
}: OutreachAssistantProps) {
  const [prospects, setProspects] = React.useState(initialProspects);
  const [selectedProspectId, setSelectedProspectId] = React.useState<string>(
    initialProspects[0]?.id ?? ''
  );
  const [drafts, setDrafts] = React.useState(initialDrafts);
  const [edits, setEdits] = React.useState<Record<string, string>>({});

  // New prospect form
  const [fullName, setFullName] = React.useState('');
  const [jobTitle, setJobTitle] = React.useState('');
  const [company, setCompany] = React.useState('');
  const [profileUrl, setProfileUrl] = React.useState('');
  const [suppliedNotes, setSuppliedNotes] = React.useState('');
  const [segmentId, setSegmentId] = React.useState(segments[0]?.id ?? '');

  const [creating, setCreating] = React.useState(false);
  const [generating, setGenerating] = React.useState(false);
  const [busyDraftId, setBusyDraftId] = React.useState<string | null>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const selectedProspect = prospects.find((p) => p.id === selectedProspectId) ?? null;

  // Latest draft per kind for the selected prospect
  const prospectDrafts = React.useMemo(() => {
    const forProspect = drafts.filter((d) => d.prospect_id === selectedProspectId);
    const order = ['connection_note', 'opening_message', 'follow_up_1', 'follow_up_2'] as const;
    return order
      .map((kind) => forProspect.find((d) => d.kind === kind))
      .filter((d): d is Draft => Boolean(d));
  }, [drafts, selectedProspectId]);

  async function handleCreateProspect(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/prospects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessProfileId: profile.id,
          audienceSegmentId: segmentId || null,
          fullName,
          jobTitle,
          company,
          profileUrl: profileUrl.trim() || null,
          suppliedNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to add prospect');
        return;
      }
      setProspects((prev) => [data.prospect, ...prev]);
      setSelectedProspectId(data.prospect.id);
      setFullName('');
      setJobTitle('');
      setCompany('');
      setProfileUrl('');
      setSuppliedNotes('');
      setNotice(`Added ${data.prospect.full_name}. Click "Generate 4-Step Sequence" to draft messages.`);
    } catch {
      setError('Network error while adding prospect.');
    } finally {
      setCreating(false);
    }
  }

  async function handleGenerateSequence() {
    if (!selectedProspect) return;
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/ai/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prospectId: selectedProspect.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to generate outreach sequence');
        return;
      }
      setDrafts((prev) => [...data.drafts, ...prev]);
      setNotice(`Generated 4 outreach drafts via ${data.provider} (${data.model}).`);
    } catch {
      setError('Network error while generating outreach.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveDraft(draft: Draft) {
    const newBody = edits[draft.id] ?? draft.body;
    setBusyDraftId(draft.id);
    setError(null);
    try {
      const res = await fetch(`/api/drafts/${draft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit',
          expectedRevision: draft.revision,
          body: newBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to save draft');
        return;
      }
      setDrafts((prev) => prev.map((d) => (d.id === draft.id ? data.draft : d)));
      setEdits((prev) => {
        const next = { ...prev };
        delete next[draft.id];
        return next;
      });
    } finally {
      setBusyDraftId(null);
    }
  }

  async function handleApproveDraft(draft: Draft) {
    setBusyDraftId(draft.id);
    setError(null);
    try {
      const res = await fetch(`/api/drafts/${draft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve',
          expectedRevision: draft.revision,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to approve draft');
        return;
      }
      setDrafts((prev) => prev.map((d) => (d.id === draft.id ? data.draft : d)));
    } finally {
      setBusyDraftId(null);
    }
  }

  async function handleCopy(draft: Draft) {
    if (!canCopyDraft(draft)) return;
    await navigator.clipboard.writeText(draft.body);
    setCopiedId(draft.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  if (!profile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Business Profile Required</CardTitle>
          <CardDescription>
            Create your Business Profile first so Outreach Assistant can ground messages in your services.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Prospect Form & Selector */}
      <div className="lg:col-span-5 space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Add Prospect Manually</CardTitle>
            <CardDescription>
              Paste fictional or manually researched prospect details. URLs are stored as inert text and never visited.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateProspect} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700" htmlFor="p-name">
                  Full name *
                </label>
                <Input
                  id="p-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Demo"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700" htmlFor="p-title">
                    Designation *
                  </label>
                  <Input
                    id="p-title"
                    required
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Founder"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700" htmlFor="p-company">
                    Company *
                  </label>
                  <Input
                    id="p-company"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="SampleWorks Agency"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700" htmlFor="p-segment">
                  Audience segment (optional)
                </label>
                <select
                  id="p-segment"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  value={segmentId}
                  onChange={(e) => setSegmentId(e.target.value)}
                >
                  <option value="">None</option>
                  {segments.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700" htmlFor="p-url">
                  Profile URL (optional, inert reference only)
                </label>
                <Input
                  id="p-url"
                  value={profileUrl}
                  onChange={(e) => setProfileUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/example-demo"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700" htmlFor="p-notes">
                  Manually supplied context / notes
                </label>
                <Textarea
                  id="p-notes"
                  value={suppliedNotes}
                  onChange={(e) => setSuppliedNotes(e.target.value)}
                  placeholder="Publicly shared interest in CRM workflows and scaling client onboarding..."
                />
              </div>

              <Button type="submit" className="w-full" disabled={creating}>
                <UserPlus className="h-4 w-4" />
                {creating ? 'Adding prospect...' : 'Save Prospect'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Select Prospect ({prospects.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[280px] overflow-y-auto">
            {prospects.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedProspectId(p.id);
                  setError(null);
                  setNotice(null);
                }}
                className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                  p.id === selectedProspectId
                    ? 'border-indigo-500 bg-indigo-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{p.full_name}</span>
                  <Badge variant="slate">{p.status}</Badge>
                </div>
                <div className="text-slate-600 mt-0.5">
                  {p.job_title} · {p.company}
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Right: Message Sequence */}
      <div className="lg:col-span-7 space-y-4">
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>
                {selectedProspect
                  ? `Outreach Sequence — ${selectedProspect.full_name}`
                  : 'Outreach Sequence'}
              </CardTitle>
              <CardDescription>
                {selectedProspect
                  ? `${selectedProspect.job_title} at ${selectedProspect.company}`
                  : 'Select or add a prospect to generate personalized messages.'}
              </CardDescription>
            </div>
            {selectedProspect && (
              <Button
                onClick={() => void handleGenerateSequence()}
                disabled={generating}
                size="sm"
              >
                {prospectDrafts.length > 0 ? (
                  <RefreshCw className="h-3.5 w-3.5" />
                ) : (
                  <MailPlus className="h-3.5 w-3.5" />
                )}
                {generating
                  ? 'Generating...'
                  : prospectDrafts.length > 0
                    ? 'Regenerate Sequence'
                    : 'Generate 4-Step Sequence'}
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}
            {notice && (
              <div className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-800">
                {notice}
              </div>
            )}

            {!selectedProspect ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Add a prospect on the left to begin.
              </p>
            ) : prospectDrafts.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No outreach drafts for <strong>{selectedProspect.full_name}</strong> yet. Click{' '}
                <strong>Generate 4-Step Sequence</strong> above.
              </p>
            ) : (
              <div className="space-y-4">
                {prospectDrafts.map((draft) => {
                  const currentText = edits[draft.id] ?? draft.body;
                  const dirty = edits[draft.id] !== undefined && edits[draft.id] !== draft.body;
                  const copyReady = !dirty && canCopyDraft(draft);
                  const busy = busyDraftId === draft.id;

                  return (
                    <div
                      key={draft.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-semibold text-slate-900">
                            {getDraftKindLabel(draft.kind)}
                          </span>
                          <p className="text-[11px] text-slate-500">
                            {SEQUENCE_GUIDANCE[draft.kind]}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[11px] font-mono ${
                              draft.kind === 'connection_note' && currentText.length > 300
                                ? 'font-semibold text-rose-600'
                                : 'text-slate-500'
                            }`}
                          >
                            {currentText.length} chars
                            {draft.kind === 'connection_note' ? ' (target ≤300)' : ''}
                          </span>
                          <Badge variant={draft.provider === 'seed' ? 'slate' : 'teal'}>
                            {draft.provider === 'seed' ? 'Seeded' : 'AI'}
                          </Badge>
                          <Badge variant={draft.status === 'approved' ? 'teal' : 'amber'}>
                            {draft.status} · rev {draft.revision}
                          </Badge>
                        </div>
                      </div>

                      <Textarea
                        className="bg-white min-h-[84px]"
                        value={currentText}
                        onChange={(e) =>
                          setEdits((prev) => ({ ...prev, [draft.id]: e.target.value }))
                        }
                      />

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy || !dirty}
                          onClick={() => void handleSaveDraft(draft)}
                        >
                          Save Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={busy || dirty || draft.status === 'approved'}
                          onClick={() => void handleApproveDraft(draft)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          disabled={!copyReady}
                          onClick={() => void handleCopy(draft)}
                        >
                          {copiedId === draft.id ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedId === draft.id ? 'Copied' : 'Copy'}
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
    </div>
  );
}
