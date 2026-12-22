import { describe, expect, it } from 'vitest';
import { canCopyDraft } from '@/lib/domain/drafts';
import { isForwardTransition } from '@/lib/domain/prospects';

describe('Draft approval gating', () => {
  it('allows copy only when approved and approved_revision matches revision', () => {
    expect(
      canCopyDraft({ status: 'approved', revision: 2, approved_revision: 2 })
    ).toBe(true);

    expect(
      canCopyDraft({ status: 'draft', revision: 2, approved_revision: null })
    ).toBe(false);

    expect(
      canCopyDraft({ status: 'approved', revision: 3, approved_revision: 2 })
    ).toBe(false);

    expect(
      canCopyDraft({ status: 'rejected', revision: 1, approved_revision: null })
    ).toBe(false);
  });
});

describe('Prospect status transition rules', () => {
  it('permits forward progression and closing', () => {
    expect(isForwardTransition('new', 'contacted')).toBe(true);
    expect(isForwardTransition('contacted', 'replied')).toBe(true);
    expect(isForwardTransition('replied', 'meeting_booked')).toBe(true);
    expect(isForwardTransition('new', 'closed')).toBe(true);
  });

  it('flags backward or same-stage transitions as non-forward', () => {
    expect(isForwardTransition('replied', 'contacted')).toBe(false);
    expect(isForwardTransition('contacted', 'contacted')).toBe(false);
    expect(isForwardTransition('closed', 'new')).toBe(false);
  });
});
