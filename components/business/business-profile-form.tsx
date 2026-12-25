'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import type { Database } from '@/lib/db/database.types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, Building2, Layers, Plus, RotateCcw } from 'lucide-react';
import {
  BUSINESS_PROFILE_EXAMPLES,
  type BusinessProfileExample,
} from '@/lib/domain/business-examples';
import { Badge } from '@/components/ui/badge';

type BusinessProfile = Database['public']['Tables']['business_profiles']['Row'];

interface BusinessProfileFormProps {
  initialProfile: BusinessProfile | null;
}

export function BusinessProfileForm({ initialProfile }: BusinessProfileFormProps) {
  const router = useRouter();
  const [profile, setProfile] = React.useState<BusinessProfile | null>(initialProfile);
  const [name, setName] = React.useState(initialProfile?.name ?? '');
  const [description, setDescription] = React.useState(initialProfile?.description ?? '');
  const [services, setServices] = React.useState(initialProfile?.services ?? '');
  const [targetCustomer, setTargetCustomer] = React.useState(
    initialProfile?.target_customer ?? ''
  );
  const [geography, setGeography] = React.useState(initialProfile?.geography ?? '');
  const [tone, setTone] = React.useState(
    initialProfile?.tone ?? 'Professional, strategic, consultative'
  );
  const [cta, setCta] = React.useState(initialProfile?.cta ?? '');
  const [saving, setSaving] = React.useState(false);
  const [loadingDemoId, setLoadingDemoId] = React.useState<string | null>(null);
  const [confirmReset, setConfirmReset] = React.useState(false);
  const [resetting, setResetting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null);

  const activeDemoMatch = profile
    ? BUSINESS_PROFILE_EXAMPLES.find(
        (ex) => ex.name.toLowerCase() === profile.name.toLowerCase()
      ) ?? null
    : null;

  async function handleResetDemo() {
    if (!activeDemoMatch) return;
    setResetting(true);
    setError(null);
    setSavedNotice(null);
    try {
      const res = await fetch('/api/business-profiles/reset-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exampleId: activeDemoMatch.id, confirm: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to reset demo data');
        return;
      }
      setConfirmReset(false);
      setProfile(data.profile);
      setSavedNotice(data.message ?? 'Demo data reset.');
      router.refresh();
    } catch {
      setError('Network error while resetting demo data.');
    } finally {
      setResetting(false);
    }
  }

  React.useEffect(() => {
    setProfile(initialProfile);
    setName(initialProfile?.name ?? '');
    setDescription(initialProfile?.description ?? '');
    setServices(initialProfile?.services ?? '');
    setTargetCustomer(initialProfile?.target_customer ?? '');
    setGeography(initialProfile?.geography ?? '');
    setTone(initialProfile?.tone ?? 'Professional, strategic, consultative');
    setCta(initialProfile?.cta ?? '');
  }, [initialProfile]);

  function startCustomBusiness() {
    setProfile(null);
    setName('');
    setDescription('');
    setServices('');
    setTargetCustomer('');
    setGeography('');
    setTone('Professional, practical, consultative');
    setCta('');
    setError(null);
    setSavedNotice(
      'Ready to create a custom business profile. Custom profiles start with an empty overview and pipeline.'
    );
  }

  async function loadDemoBusiness(example: BusinessProfileExample) {
    setLoadingDemoId(example.id);
    setError(null);
    setSavedNotice(null);

    try {
      const res = await fetch('/api/business-profiles/load-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exampleId: example.id }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to load demo business');
        return;
      }

      const loaded: BusinessProfile = data.profile;
      setProfile(loaded);
      setName(loaded.name);
      setDescription(loaded.description);
      setServices(loaded.services);
      setTargetCustomer(loaded.target_customer);
      setGeography(loaded.geography ?? '');
      setTone(loaded.tone);
      setCta(loaded.cta ?? '');
      setSavedNotice(
        data.seeded
          ? `Activated "${loaded.name}" with unique fictional segments, prospects, drafts, and dashboard activity.`
          : `Switched to "${loaded.name}".`
      );
      router.refresh();
    } catch {
      setError('Network error while loading demo business.');
    } finally {
      setLoadingDemoId(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(null);

    const payload = {
      name,
      description,
      services,
      target_customer: targetCustomer,
      geography: geography.trim() || null,
      tone,
      cta: cta.trim() || null,
    };

    try {
      const res = await fetch(
        profile ? `/api/business-profiles/${profile.id}` : '/api/business-profiles',
        {
          method: profile ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to save business profile');
        return;
      }

      setProfile(data.profile);
      setSavedNotice(
        profile
          ? 'Business profile updated persistently.'
          : 'Custom business profile created. Its overview starts empty until you add prospects.'
      );
      router.refresh();
    } catch {
      setError('Network error while saving business profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-indigo-600" />
              <CardTitle>Demo Business Workspaces (Pre-seeded Fictional Data)</CardTitle>
            </div>
            <CardDescription>
              Select any demo business below to activate it with unique fictional audience segments, content ideas, prospects, drafts, and dashboard metrics.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={startCustomBusiness}
          >
            <Plus className="h-3.5 w-3.5" />
            New Custom Business
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {BUSINESS_PROFILE_EXAMPLES.map((example) => {
              const isActive =
                profile?.name.toLowerCase() === example.name.toLowerCase();
              const isLoading = loadingDemoId === example.id;
              return (
                <button
                  key={example.id}
                  type="button"
                  disabled={loadingDemoId !== null}
                  onClick={() => void loadDemoBusiness(example)}
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors cursor-pointer disabled:opacity-60 ${
                    isActive
                      ? 'border-indigo-500 bg-indigo-50/70'
                      : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <Badge variant={isActive ? 'indigo' : 'slate'}>
                      {example.category}
                    </Badge>
                    <Building2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                  </div>
                  <div className="mt-2 text-sm font-semibold text-slate-900">
                    {example.name}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                    {example.tagline}
                  </p>
                  <div className="mt-2 flex w-full items-center justify-between text-[11px]">
                    <span className="text-slate-500">
                      {example.demoData.prospects.length} demo prospects
                    </span>
                    <span className="font-medium text-indigo-600">
                      {isLoading
                        ? 'Loading...'
                        : isActive
                          ? 'Active ✓'
                          : 'Switch & Load →'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {profile ? `Edit Profile — ${profile.name}` : 'Create Custom Business Profile'}
          </CardTitle>
          <CardDescription>
            This profile grounds your Audience Finder, Content Studio, and Outreach Assistant.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="bp-name">
                  Business name *
                </label>
                <Input
                  id="bp-name"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Auraa Media Studio"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="bp-geo">
                  Geography (optional)
                </label>
                <Input
                  id="bp-geo"
                  maxLength={240}
                  value={geography}
                  onChange={(e) => setGeography(e.target.value)}
                  placeholder="Kolkata, Gurugram, Bengaluru, Delhi, UAE, Spain, Canada"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700" htmlFor="bp-desc">
                Business description *
              </label>
              <Textarea
                id="bp-desc"
                required
                minLength={10}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what your business does and the practical problem it solves..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700" htmlFor="bp-services">
                Services & value proposition *
              </label>
              <Textarea
                id="bp-services"
                required
                minLength={5}
                maxLength={1500}
                value={services}
                onChange={(e) => setServices(e.target.value)}
                placeholder="Digital marketing, SEO, ads, web/app dev, AI automation..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700" htmlFor="bp-target">
                Target customer *
              </label>
              <Textarea
                id="bp-target"
                required
                minLength={5}
                maxLength={1000}
                value={targetCustomer}
                onChange={(e) => setTargetCustomer(e.target.value)}
                placeholder="Founders, CEOs, and marketing heads at growing companies..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="bp-tone">
                  Brand tone * <span className="font-normal text-slate-400">(max 60 chars)</span>
                </label>
                <Input
                  id="bp-tone"
                  required
                  minLength={2}
                  maxLength={60}
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  placeholder="Professional, strategic, consultative"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="bp-cta">
                  Default CTA (optional)
                </label>
                <Input
                  id="bp-cta"
                  maxLength={300}
                  value={cta}
                  onChange={(e) => setCta(e.target.value)}
                  placeholder="Book a free growth consultation..."
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}

            {savedNotice && (
              <div className="flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{savedNotice}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                {activeDemoMatch && !confirmReset && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmReset(true)}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Demo Data
                  </Button>
                )}
                {activeDemoMatch && confirmReset && (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
                    <span>Restore fictional demo data for {activeDemoMatch.name}?</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setConfirmReset(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      disabled={resetting}
                      onClick={() => void handleResetDemo()}
                    >
                      {resetting ? 'Resetting...' : 'Confirm Reset'}
                    </Button>
                  </div>
                )}
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : profile ? 'Save changes' : 'Create business profile'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
