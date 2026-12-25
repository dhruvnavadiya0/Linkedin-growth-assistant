'use client';

import * as React from 'react';
import type { Database } from '@/lib/db/database.types';
import { canCopyDraft, getDraftKindLabel } from '@/lib/domain/drafts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Check, CheckCircle2, Copy, Search } from 'lucide-react';

type Draft = Database['public']['Tables']['drafts']['Row'];

export function DraftLibrary({ initialDrafts }: { initialDrafts: Draft[] }) {
  const [drafts, setDrafts] = React.useState(initialDrafts);
  const [query, setQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [kindFilter, setKindFilter] = React.useState<string>('all');
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const filtered = drafts.filter((d) => {
    if (statusFilter !== 'all' && d.status !== statusFilter) return false;
    if (kindFilter !== 'all' && d.kind !== kindFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        (d.title ?? '').toLowerCase().includes(q) ||
        d.body.toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function handleApprove(draft: Draft) {
    const res = await fetch(`/api/drafts/${draft.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'approve',
        expectedRevision: draft.revision,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setDrafts((prev) => prev.map((item) => (item.id === draft.id ? data.draft : item)));
    }
  }

  async function handleCopy(draft: Draft) {
    if (!canCopyDraft(draft)) return;
    await navigator.clipboard.writeText(draft.body);
    setCopiedId(draft.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search saved posts and outreach drafts..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value)}
        >
          <option value="all">All kinds</option>
          <option value="post">LinkedIn Post</option>
          <option value="connection_note">Connection Note</option>
          <option value="opening_message">Opening Message</option>
          <option value="follow_up_1">Follow-up 1</option>
          <option value="follow_up_2">Follow-up 2</option>
        </select>
        <select
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-slate-500">
            No drafts match your current filters.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((draft) => {
            const copyReady = canCopyDraft(draft);
            return (
              <Card key={draft.id} className="flex flex-col justify-between">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="indigo">{getDraftKindLabel(draft.kind)}</Badge>
                      <Badge variant={draft.provider === 'seed' ? 'slate' : 'teal'}>
                        {draft.provider === 'seed' ? 'Seeded example' : 'AI generated'}
                      </Badge>
                    </div>
                    <Badge variant={draft.status === 'approved' ? 'teal' : 'amber'}>
                      {draft.status} · rev {draft.revision}
                    </Badge>
                  </div>
                  {draft.title && <CardTitle className="mt-2 text-sm">{draft.title}</CardTitle>}
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700 line-clamp-6">
                    {draft.body}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-[11px] text-slate-400">
                      {draft.provider} ({draft.model})
                    </span>
                    <div className="flex gap-2">
                      {draft.status !== 'approved' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => void handleApprove(draft)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!copyReady}
                        onClick={() => void handleCopy(draft)}
                      >
                        {copiedId === draft.id ? (
                          <Check className="h-3.5 w-3.5 text-teal-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedId === draft.id ? 'Copied' : 'Copy'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
