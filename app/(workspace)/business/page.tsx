import { requireWorkspaceContext } from '@/lib/supabase/server';
import { BusinessProfileForm } from '@/components/business/business-profile-form';

export default async function BusinessProfilePage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();

  const { data: profiles } = await supabase
    .from('business_profiles')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true })
    .limit(1);

  const initialProfile = profiles?.[0] ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Business Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Define your business, services, target customer, and voice. All AI generations use this saved context.
        </p>
      </div>

      <BusinessProfileForm initialProfile={initialProfile} />
    </div>
  );
}
