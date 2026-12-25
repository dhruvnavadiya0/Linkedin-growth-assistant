import { PageHeading } from '@/components/layout/page-heading';
import { requireWorkspaceContext } from '@/lib/supabase/server';
import { ContentStudio } from '@/components/content/content-studio';

export default async function ContentPage() {
  const { supabase, workspaceId } = await requireWorkspaceContext();

  const { data: profiles } = await supabase
    .from('business_profiles')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: true })
    .limit(1);

  const profile = profiles?.[0] ?? null;

  const [{ data: segments }, { data: ideas }, { data: posts }] = profile
    ? await Promise.all([
        supabase
          .from('audience_segments')
          .select('*')
          .eq('workspace_id', workspaceId)
          .eq('business_profile_id', profile.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('content_ideas')
          .select('*')
          .eq('workspace_id', workspaceId)
          .eq('business_profile_id', profile.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('drafts')
          .select('*')
          .eq('workspace_id', workspaceId)
          .eq('business_profile_id', profile.id)
          .eq('kind', 'post')
          .order('updated_at', { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <PageHeading tone="lilac">
        <h1 className="text-slate-900">
          Content Studio
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Generate tailored LinkedIn post ideas, draft full posts, edit, approve, and copy for manual posting.
        </p>
      </PageHeading>

      <ContentStudio
        profile={profile}
        segments={segments ?? []}
        initialIdeas={ideas ?? []}
        initialPosts={posts ?? []}
      />
    </div>
  );
}
