'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import type { Database } from '@/lib/db/database.types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, Building2, Layers } from 'lucide-react';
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
  const [activeExampleId, setActiveExampleId] = React.useState<string | null>(null);
  const [name, setName] = React.useState(initialProfile?.name ?? '');
  const [description, setDescription] = React.useState(initialProfile?.description ?? '');
  const [services, setServices] = React.useState(initialProfile?.services ?? '');
  const [targetCustomer, setTargetCustomer] = React.useState(
    initialProfile?.target_customer ?? ''
  );
  const [geography, setGeography] = React.useState(initialProfile?.geography ?? '');
  const [tone, setTone] = React.useState(initialProfile?.tone ?? 'Consultative, practical');
  const [cta, setCta] = React.useState(initialProfile?.cta ?? '');
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null);

  function fillExample(example: BusinessProfileExample) {
    setActiveExampleId(example.id);
    setName(example.name);
    setDescription(example.description);
    setServices(example.services);
    setTargetCustomer(example.target_customer);
    setGeography(example.geography);
    setTone(example.tone);
    setCta(example.cta);
    setError(null);
    setSavedNotice(
      `Loaded "${example.name}" example. Review or customize the fields, then click ${
        profile ? 'Save changes' : 'Create business profile'
      } to persist it.`
    );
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
      setSavedNotice('Business profile saved persistently.');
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
        <CardHeader>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-indigo-600" />
            <CardTitle>Detailed Business Examples</CardTitle>
          </div>
          <CardDescription>
            Load a rich fictional business profile across different industries to test Audience Finder, Content Studio, and Outreach Assistant with Gemini.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {BUSINESS_PROFILE_EXAMPLES.map((example) => {
              const isSelected = activeExampleId === example.id;
              return (
                <button
                  key={example.id}
                  type="button"
                  onClick={() => fillExample(example)}
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/70'
                      : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <Badge variant={isSelected ? 'indigo' : 'slate'}>
                      {example.category}
                    </Badge>
                    <Building2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                  </div>
                  <div className="mt-2 text-sm font-semibold text-slate-900">
                    {example.name}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                    {example.tagline}
                  </p>
                  <span className="mt-2 text-[11px] font-medium text-indigo-600">
                    {isSelected ? 'Loaded in form ✓' : 'Load detailed profile →'}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {profile ? 'Edit Business Profile' : 'Create Business Profile'}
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
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="BrightBridge Automation"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700" htmlFor="bp-geo">
                Geography (optional)
              </label>
              <Input
                id="bp-geo"
                value={geography}
                onChange={(e) => setGeography(e.target.value)}
                placeholder="Mumbai, India"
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
              value={services}
              onChange={(e) => setServices(e.target.value)}
              placeholder="Lead follow-up automation, CRM routing, appointment workflows..."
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
              value={targetCustomer}
              onChange={(e) => setTargetCustomer(e.target.value)}
              placeholder="Founders of 10-50 employee service businesses in Mumbai..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700" htmlFor="bp-tone">
                Brand tone *
              </label>
              <Input
                id="bp-tone"
                required
                minLength={2}
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                placeholder="Consultative, practical, no-hype"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700" htmlFor="bp-cta">
                Default CTA (optional)
              </label>
              <Input
                id="bp-cta"
                value={cta}
                onChange={(e) => setCta(e.target.value)}
                placeholder="Reply if you want a quick workflow audit."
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

          <div className="flex justify-end">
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
