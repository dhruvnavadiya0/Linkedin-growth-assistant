'use client';

import * as React from 'react';
import type { Database } from '@/lib/db/database.types';
import { canCopyDraft } from '@/lib/domain/drafts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Check, CheckCircle2, Copy, Eye, PenLine, RefreshCw, Lightbulb } from 'lucide-react';

type BusinessProfile = Database['public']['Tables']['business_profiles']['Row'];
type AudienceSegment = Database['public']['Tables']['audience_segments']['Row'];
type ContentIdea = Database['public']['Tables']['content_ideas']['Row'];
type Draft = Database['public']['Tables']['drafts']['Row'];

interface ContentStudioProps {
  profile: BusinessProfile | null;
  segments: AudienceSegment[];
  initialIdeas: ContentIdea[];
  initialPosts: Draft[];
}

export function ContentStudio({
  profile,
  segments,
  initialIdeas,
  initialPosts,
}: ContentStudioProps) {
  const [ideas, setIdeas] = React.useState(initialIdeas);
  const [posts, setPosts] = React.useState(initialPosts);
  const [selectedSegmentId, setSelectedSegmentId] = React.useState<string>(
    segments[0]?.id ?? ''
  );
  const [topicFocus, setTopicFocus] = React.useState('');
  const [lengthSetting, setLengthSetting] = React.useState<'short' | 'medium' | 'long'>('medium');
  const [toneOverride, setToneOverride] = React.useState('');

  const [selectedIdeaId, setSelectedIdeaId] = React.useState<string>(
    initialIdeas[0]?.id ?? ''
  );
  const [activeDraft, setActiveDraft] = React.useState<Draft | null>(
    initialPosts[0] ?? null
  );
  const [editTitle, setEditTitle] = React.useState(initialPosts[0]?.title ?? '');
  const [editBody, setEditBody] = React.useState(initialPosts[0]?.body ?? '');
  const [previewMode, setPreviewMode] = React.useState(false);

  const [generatingIdeas, setGeneratingIdeas] = React.useState(false);
  const [generatingPost, setGeneratingPost] = React.useState(false);
  const [savingDraft, setSavingDraft] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  function selectDraft(d: Draft) {
    setActiveDraft(d);
    setEditTitle(d.title ?? '');
    setEditBody(d.body);
    setError(null);
    setNotice(null);
  }

  async function handleGenerateIdeas() {
    if (!profile) return;
    setGeneratingIdeas(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/ai/content-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessProfileId: profile.id,
          audienceSegmentId: selectedSegmentId || null,
          topicFocus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to generate ideas');
        return;
      }
      setIdeas((prev) => [...data.ideas, ...prev]);
      if (data.ideas[0]) setSelectedIdeaId(data.ideas[0].id);
      setNotice(`Generated 5 ideas via ${data.provider} (${data.model}).`);
    } catch {
      setError('Network error while generating ideas.');
    } finally {
      setGeneratingIdeas(false);
    }
  }

  async function handleGeneratePost(ideaId: string) {
    if (!profile || !ideaId) return;
    setGeneratingPost(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/ai/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessProfileId: profile.id,
          contentIdeaId: ideaId,
          length: lengthSetting,
          toneOverride: toneOverride.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to generate full post');
        return;
      }
      setPosts((prev) => [data.draft, ...prev]);
      selectDraft(data.draft);
      setNotice('New post draft created (status: draft). Review, edit, and approve before copying.');
    } catch {
      setError('Network error while generating full post.');
    } finally {
      setGeneratingPost(false);
    }
  }

  async function handleSaveEdit() {
    if (!activeDraft) return;
    setSavingDraft(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/drafts/${activeDraft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit',
          expectedRevision: activeDraft.revision,
          title: editTitle.trim() || null,
          body: editBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to save draft');
        return;
      }
      setPosts((prev) => prev.map((p) => (p.id === data.draft.id ? data.draft : p)));
      selectDraft(data.draft);
      setNotice('Saved changes. Approval was reset to draft for this new revision.');
    } catch {
      setError('Network error while saving draft.');
    } finally {
      setSavingDraft(false);
    }
  }

  async function handleApprove() {
    if (!activeDraft) return;
    setSavingDraft(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/drafts/${activeDraft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve',
          expectedRevision: activeDraft.revision,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to approve draft');
        return;
      }
      setPosts((prev) => prev.map((p) => (p.id === data.draft.id ? data.draft : p)));
      selectDraft(data.draft);
      setNotice('Draft approved. You can now copy it for manual posting.');
    } catch {
      setError('Network error while approving draft.');
    } finally {
      setSavingDraft(false);
    }
  }

  async function handleCopy() {
    if (!activeDraft || !canCopyDraft(activeDraft)) return;
    await navigator.clipboard.writeText(activeDraft.body);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (!profile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Business Profile Required</CardTitle>
          <CardDescription>
            Create your Business Profile first so Content Studio can generate tailored post ideas and drafts.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const isDirty =
    activeDraft !== null &&
    (editBody !== activeDraft.body || (editTitle ?? '') !== (activeDraft.title ?? ''));
  const copyAllowed = activeDraft !== null && !isDirty && canCopyDraft(activeDraft);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>1. Generate Post Ideas</CardTitle>
          <CardDescription>
            Pick an audience segment and optional topic focus to generate 5 saved LinkedIn post ideas.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700" htmlFor="cs-segment">
                Target audience segment
              </label>
              <select
                id="cs-segment"
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                value={selectedSegmentId}
                onChange={(e) => setSelectedSegmentId(e.target.value)}
              >
                <option value="">General ({profile.target_customer.slice(0, 45)}...)</option>
                {segments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700" htmlFor="cs-topic">
                Topic focus (optional)
              </label>
              <Input
                id="cs-topic"
                value={topicFocus}
                onChange={(e) => setTopicFocus(e.target.value)}
                placeholder="e.g., enquiry handoff speed, CRM hygiene"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={() => void handleGenerateIdeas()} disabled={generatingIdeas}>
              <Lightbulb className="h-4 w-4" />
              {generatingIdeas ? 'Generating 5 ideas...' : 'Generate 5 Post Ideas'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs text-teal-800">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Saved Ideas */}
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>2. Saved Post Ideas ({ideas.length})</CardTitle>
              <CardDescription>Select an idea and generate a full post draft.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600" htmlFor="cs-length">
                    Length
                  </label>
                  <select
                    id="cs-length"
                    className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs"
                    value={lengthSetting}
                    onChange={(e) =>
                      setLengthSetting(e.target.value as 'short' | 'medium' | 'long')
                    }
                  >
                    <option value="short">Short (~90-140w)</option>
                    <option value="medium">Medium (~150-220w)</option>
                    <option value="long">Long (~240-340w)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600" htmlFor="cs-tone">
                    Tone override
                  </label>
                  <Input
                    id="cs-tone"
                    className="h-8 text-xs"
                    value={toneOverride}
                    onChange={(e) => setToneOverride(e.target.value)}
                    placeholder={profile.tone}
                  />
                </div>
              </div>

              {ideas.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No ideas yet. Generate 5 ideas above.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                  {ideas.map((idea) => {
                    const selected = idea.id === selectedIdeaId;
                    return (
                      <div
                        key={idea.id}
                        onClick={() => setSelectedIdeaId(idea.id)}
                        className={`rounded-lg border p-3 text-xs transition-colors cursor-pointer ${
                          selected
                            ? 'border-indigo-500 bg-indigo-50/50'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-semibold text-slate-900">{idea.title}</div>
                        <p className="mt-1 text-slate-600">Hook: {idea.hook}</p>
                        <p className="mt-1 text-slate-500">Angle: {idea.angle}</p>
                        <div className="mt-2.5 flex items-center justify-between">
                          <span className="text-[11px] text-slate-400 truncate max-w-[180px]">
                            CTA: {idea.cta}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            className="shrink-0" disabled={generatingPost}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedIdeaId(idea.id);
                              void handleGeneratePost(idea.id);
                            }}
                          >
                            {generatingPost && selected ? 'Writing...' : 'Write Post'}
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

        {/* Right: Editor & Preview */}
        <div className="lg:col-span-7 space-y-4">
          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-3 [&>div:first-child]:flex-[1_1_240px]">
              <div>
                <CardTitle>3. Post Editor & Approval</CardTitle>
                <CardDescription>
                  Editing invalidates prior approval. Copy is unlocked only when approved.
                </CardDescription>
              </div>
              {activeDraft && (
                <div className="flex items-center gap-2">
                  <Badge variant={activeDraft.status === 'approved' ? 'teal' : 'amber'}>
                    {activeDraft.status} · rev {activeDraft.revision}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPreviewMode(!previewMode)}
                  >
                    {previewMode ? (
                      <>
                        <PenLine className="h-3.5 w-3.5" /> Edit
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Preview
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {!activeDraft ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  Select an idea on the left and click <strong>Write Post</strong>, or choose a saved post below.
                </p>
              ) : (
                <>
                  {previewMode ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                      {editTitle && (
                        <h4 className="text-sm font-semibold text-slate-900">{editTitle}</h4>
                      )}
                      <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                        {editBody}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-700" htmlFor="post-title">
                          Draft title (internal label)
                        </label>
                        <Input
                          id="post-title"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-medium text-slate-700" htmlFor="post-body">
                            Post body
                          </label>
                          <span className="text-[11px] text-slate-400">
                            {editBody.length} chars
                          </span>
                        </div>
                        <Textarea
                          id="post-body"
                          className="min-h-[240px] leading-relaxed"
                          value={editBody}
                          onChange={(e) => setEditBody(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={savingDraft || !isDirty}
                        onClick={() => void handleSaveEdit()}
                      >
                        Save Edit
                      </Button>
                      {activeDraft.content_idea_id && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="shrink-0" disabled={generatingPost}
                          onClick={() => void handleGeneratePost(activeDraft.content_idea_id!)}
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Regenerate
                        </Button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={savingDraft || isDirty || activeDraft.status === 'approved'}
                        onClick={() => void handleApprove()}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        disabled={!copyAllowed}
                        onClick={() => void handleCopy()}
                        title={
                          copyAllowed
                            ? 'Copy approved post'
                            : 'Save edits and approve before copying'
                        }
                      >
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy Post'}
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {posts.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <div className="text-xs font-semibold text-slate-600 mb-2">
                    Saved Post Drafts ({posts.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {posts.slice(0, 8).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => selectDraft(p)}
                        className={`rounded-lg border px-2.5 py-1.5 text-left text-xs cursor-pointer ${
                          activeDraft?.id === p.id
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-medium truncate block max-w-[160px]">
                          {p.title || 'Untitled post'}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {p.status} · rev {p.revision}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
