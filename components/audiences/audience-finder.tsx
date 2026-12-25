'use client';

import * as React from 'react';
import type { Database } from '@/lib/db/database.types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Check, Copy, Search, ScanSearch } from 'lucide-react';

type BusinessProfile = Database['public']['Tables']['business_profiles']['Row'];
type AudienceStrategy = Database['public']['Tables']['audience_strategies']['Row'];
type AudienceSegment = Database['public']['Tables']['audience_segments']['Row'];

interface AudienceFinderProps {
  profile: BusinessProfile | null;
  initialStrategies: AudienceStrategy[];
  initialSegments: AudienceSegment[];
}

export function AudienceFinder({
  profile,
  initialStrategies,
  initialSegments,
}: AudienceFinderProps) {
  const [strategies, setStrategies] = React.useState(initialStrategies);
  const [segments, setSegments] = React.useState(initialSegments);
  const [selectedStrategyId, setSelectedStrategyId] = React.useState<string>(
    initialStrategies[0]?.id ?? ''
  );
  const [focusBrief, setFocusBrief] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [confirmRegenerate, setConfirmRegenerate] = React.useState(false);

  const activeStrategy =
    strategies.find((s) => s.id === selectedStrategyId) ?? strategies[0] ?? null;
  const visibleSegments = activeStrategy
    ? segments.filter((s) => s.strategy_id === activeStrategy.id)
    : segments;

  async function runGeneration() {
    if (!profile) return;
    setLoading(true);
    setError(null);
    setConfirmRegenerate(false);

    try {
      const res = await fetch('/api/ai/audience', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessProfileId: profile.id,
          focusBrief,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to generate audience strategy');
        return;
      }

      setStrategies((prev) => [data.strategy, ...prev]);
      setSegments((prev) => [...data.segments, ...prev]);
      setSelectedStrategyId(data.strategy.id);
    } catch {
      setError('Network error while contacting AI provider.');
    } finally {
      setLoading(false);
    }
  }

  function handleGenerateClick() {
    if (visibleSegments.length > 0 && !confirmRegenerate) {
      setConfirmRegenerate(true);
      return;
    }
    void runGeneration();
  }

  async function copyText(id: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  if (!profile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Business Profile Required</CardTitle>
          <CardDescription>
            Create your Business Profile first so Audience Finder can tailor job titles, industries, and manual LinkedIn search criteria.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Generate Target Audience Segments</CardTitle>
          <CardDescription>
            Grounds suggestions in <strong>{profile.name}</strong>. Use the generated keywords and queries manually in LinkedIn Search.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700" htmlFor="audience-brief">
              Optional campaign focus or geographic refinement
            </label>
            <Textarea
              id="audience-brief"
              value={focusBrief}
              onChange={(e) => setFocusBrief(e.target.value)}
              placeholder="e.g., Focus on founders of 10-50 employee service businesses in Mumbai handling inbound enquiries manually..."
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          {confirmRegenerate && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
              <span>
                You already have saved segments. Generating a new strategy will keep history in the database and display the new 3 segments as active.
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmRegenerate(false)}
                >
                  Cancel
                </Button>
                <Button size="sm" onClick={() => void runGeneration()} disabled={loading}>
                  Confirm & Generate
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
              <span>
                {activeStrategy
                  ? `Showing ${activeStrategy.provider === 'seed' ? 'seeded demo' : activeStrategy.provider} (${activeStrategy.model})`
                  : 'No audience strategy generated yet'}
              </span>
              {strategies.length > 1 && (
                <select
                  aria-label="Strategy history"
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700"
                  value={activeStrategy?.id ?? ''}
                  onChange={(e) => setSelectedStrategyId(e.target.value)}
                >
                  {strategies.map((st, idx) => (
                    <option key={st.id} value={st.id}>
                      {idx === 0 ? 'Latest' : `History #${strategies.length - idx}`} · {st.provider} · {new Date(st.created_at).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <Button onClick={handleGenerateClick} disabled={loading}>
              <ScanSearch className="h-4 w-4" />
              {loading ? 'Generating 3 segments...' : 'Generate Audience Strategy'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {visibleSegments.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-slate-500">
            No audience segments yet. Click <strong>Generate Audience Strategy</strong> above to create 3 actionable segments.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleSegments.map((seg) => (
            <Card key={seg.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{seg.name}</CardTitle>
                  <Badge variant="indigo">Segment</Badge>
                </div>
                <CardDescription>
                  Company size: {seg.company_sizes.join(', ') || 'Any'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-xs flex-1">
                <div>
                  <div className="font-semibold text-slate-700 mb-1">Target Job Titles</div>
                  <div className="flex flex-wrap gap-1.5">
                    {seg.job_titles.map((t) => (
                      <Badge key={t} variant="slate">{t}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-700 mb-1">Industries</div>
                  <div className="flex flex-wrap gap-1.5">
                    {seg.industries.map((ind) => (
                      <Badge key={ind} variant="teal">{ind}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-700 mb-1">Manual Search Queries</div>
                  <div className="space-y-1.5">
                    {seg.search_queries.map((q, idx) => {
                      const key = `${seg.id}-q-${idx}`;
                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5"
                        >
                          <span className="flex items-center gap-1.5 text-xs text-slate-700 break-words">
                            <Search className="h-3 w-3 shrink-0 text-slate-400" />
                            {q}
                          </span>
                          <button
                            type="button"
                            onClick={() => void copyText(key, q)}
                            className="shrink-0 rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
                            title="Copy search query"
                          >
                            {copiedId === key ? (
                              <Check className="h-3.5 w-3.5 text-teal-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-700 mb-1">
                    Pain Points <span className="font-normal text-slate-400">(Hypotheses)</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    {seg.pain_points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="font-semibold text-slate-700 mb-1">Research Checklist</div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    {seg.research_questions.map((rq) => (
                      <li key={rq}>{rq}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
