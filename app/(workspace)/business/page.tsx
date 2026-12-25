import { PageHeading } from '@/components/layout/page-heading';
import { requireWorkspaceContext } from '@/lib/supabase/server';
import { getActiveBusinessProfile } from '@/lib/supabase/active-profile';
import { BusinessProfileForm } from '@/components/business/business-profile-form';

export default async function BusinessProfilePage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();
  const { activeProfile } = await getActiveBusinessProfile(supabase, workspaceId);

  return (
    <div className="space-y-6">
      <PageHeading tone="peach">
        <h1 className="text-slate-900">Business Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Switch between pre-seeded fictional demo businesses or create your own custom profile. All AI generations use the active profile.
        </p>
      </PageHeading>

      <BusinessProfileForm initialProfile={activeProfile} />
    </div>
  );
}
