'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import type { Database } from '@/lib/db/database.types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, Sparkles } from 'lucide-react';

type BusinessProfile = Database['public']['Tables']['business_profiles']['Row'];

interface BusinessProfileFormProps {
  initialProfile: BusinessProfile | null;
}

const BRIGHTBRIDGE_EXAMPLE = {
  name: 'BrightBridge Automation',
  description:
    'We help small service businesses eliminate slow manual lead follow-up using clean CRM workflows and instant response routing.',
  services:
    'Lead follow-up automation, CRM pipeline setup, enquiry routing, and appointment booking workflows',
  target_customer:
    'Founders and operations heads of 10-50 employee service businesses',
  geography: 'Mumbai, Bengaluru, and remote India',
  tone: 'Consultative, practical, no-hype',
  cta: 'Reply if you want a quick 10-minute workflow audit.',
};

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
  const [tone, setTone] = React.useState(initialProfile?.tone ?? 'Consultative, practical');
  const [cta, setCta] = React.useState(initialProfile?.cta ?? '');
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null);

  function fillExample() {
    setName(BRIGHTBRIDGE_EXAMPLE.name);
    setDescription(BRIGHTBRIDGE_EXAMPLE.description);
    setServices(BRIGHTBRIDGE_EXAMPLE.services);
    setTargetCustomer(BRIGHTBRIDGE_EXAMPLE.target_customer);
    setGeography(BRIGHTBRIDGE_EXAMPLE.geography);
    setTone(BRIGHTBRIDGE_EXAMPLE.tone);
    setCta(BRIGHTBRIDGE_EXAMPLE.cta);
    setError(null);
    setSavedNotice(null);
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
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>
            {profile ? 'Edit Business Profile' : 'Create Business Profile'}
          </CardTitle>
          <CardDescription>
            This profile grounds your Audience Finder, Content Studio, and Outreach Assistant.
          </CardDescription>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={fillExample}>
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
          Load BrightBridge Example
        </Button>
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
  );
}
