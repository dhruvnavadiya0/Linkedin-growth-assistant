'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ShieldCheck, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = React.useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlErr = params.get('error');
    if (urlErr) {
      setError(urlErr);
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError(signInError.message);
          return;
        }
        await fetch('/api/workspace/bootstrap', { method: 'POST' });
        router.push('/dashboard');
        router.refresh();
      } else {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        await fetch('/api/workspace/bootstrap', { method: 'POST' });
        setMessage('Account created. If email confirmation is disabled, you can sign in now.');
        setMode('signin');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to authentication service. Check .env.local.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Prospect Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            AI workspace for LinkedIn strategy, posts, and manual outreach
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{mode === 'signin' ? 'Sign in to your workspace' : 'Create an account'}</CardTitle>
            <CardDescription>
              All posting and outreach is manual. Nothing is ever sent or scraped automatically.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="email">
                  Email address
                </label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="demo@brightbridge.example"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="password">
                  Password
                </label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </div>
              )}
              {message && (
                <div className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-800">
                  {message}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading
                  ? 'Please wait...'
                  : mode === 'signin'
                    ? 'Sign in'
                    : 'Create account'}
              </Button>
            </form>

            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <button
                type="button"
                className="font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                onClick={() => {
                  setMode(mode === 'signin' ? 'signup' : 'signin');
                  setError(null);
                  setMessage(null);
                }}
              >
                {mode === 'signin' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
              </button>
              <button
                type="button"
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
                onClick={() => {
                  setEmail('demo@brightbridge.example');
                  setPassword('DemoPass123!');
                }}
              >
                Fill seeded demo
              </button>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
          <div>
            <p className="font-medium text-slate-800">Demo Reviewer Note</p>
            <p className="mt-0.5">
              After running <code className="rounded bg-slate-100 px-1">supabase/seed.sql</code>, sign in with{' '}
              <code className="rounded bg-slate-100 px-1">demo@brightbridge.example</code> /{' '}
              <code className="rounded bg-slate-100 px-1">DemoPass123!</code> to inspect BrightBridge Automation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
