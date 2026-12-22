import type { Database } from '@/lib/db/database.types';

export type DraftRow = Database['public']['Tables']['drafts']['Row'];

export function canCopyDraft(
  draft: Pick<DraftRow, 'status' | 'revision' | 'approved_revision'>
): boolean {
  return (
    draft.status === 'approved' &&
    draft.approved_revision !== null &&
    draft.approved_revision === draft.revision
  );
}

export function getDraftKindLabel(kind: DraftRow['kind']): string {
  switch (kind) {
    case 'post':
      return 'LinkedIn Post';
    case 'connection_note':
      return 'Connection Note';
    case 'opening_message':
      return 'Opening Message';
    case 'follow_up_1':
      return 'Follow-up 1';
    case 'follow_up_2':
      return 'Follow-up 2';
  }
}
