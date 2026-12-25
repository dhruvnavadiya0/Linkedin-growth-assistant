import { PageHeading } from '@/components/layout/page-heading';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { isSupabaseConfigured } from '@/lib/utils';

export default function SettingsPage() {
  const supabaseReady = isSupabaseConfigured();
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY);
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  return (
    <div className="space-y-6">
      <PageHeading tone="lilac">
        <h1 className="text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Environment readiness and Gemini AI configuration (secrets are never exposed).
        </p>
      </PageHeading>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Database</CardTitle>
            <CardDescription>Dedicated Supabase PostgreSQL project status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Supabase connection</span>
              <Badge variant={supabaseReady ? 'teal' : 'amber'}>
                {supabaseReady ? 'Configured' : 'Missing env'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Timezone</span>
              <span className="font-mono text-xs text-slate-800">
                {process.env.APP_TIMEZONE || 'Asia/Kolkata'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Provider</CardTitle>
            <CardDescription>Powered by Google Gemini (server-only)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Active provider</span>
              <Badge variant="indigo">gemini</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Gemini model</span>
              <span className="font-mono text-xs text-slate-800">{geminiModel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Gemini API key</span>
              <Badge variant={geminiConfigured ? 'teal' : 'rose'}>
                {geminiConfigured ? 'Present (server-only)' : 'Missing'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
