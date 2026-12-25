import { z } from 'zod';
import type { ProspectStatus } from '@/lib/db/database.types';

export const PROSPECT_STATUSES: ProspectStatus[] = [
  'new',
  'contacted',
  'replied',
  'meeting_booked',
  'closed',
];

export const PROSPECT_STATUS_LABELS: Record<ProspectStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  replied: 'Replied',
  meeting_booked: 'Meeting Booked',
  closed: 'Closed',
};

export const safeOptionalUrlSchema = z
  .string()
  .trim()
  .max(300)
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) => {
      if (v === null) return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Profile URL must start with http:// or https://' }
  );

export const createProspectSchema = z.object({
  businessProfileId: z.string().uuid(),
  audienceSegmentId: z.string().uuid().optional().nullable(),
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  jobTitle: z.string().trim().min(2, 'Job title is required').max(120),
  company: z.string().trim().min(1, 'Company is required').max(120),
  profileUrl: safeOptionalUrlSchema,
  suppliedNotes: z.string().trim().max(2000).optional().default(''),
});

export const updateProspectSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  jobTitle: z.string().trim().min(2).max(120).optional(),
  company: z.string().trim().min(1).max(120).optional(),
  profileUrl: safeOptionalUrlSchema,
  suppliedNotes: z.string().trim().max(2000).optional(),
  audienceSegmentId: z.string().uuid().nullable().optional(),
});

export function isForwardTransition(from: ProspectStatus, to: ProspectStatus): boolean {
  if (from === to) return false;
  if (from === 'closed') return false;
  if (to === 'closed') return true;
  const order: Record<Exclude<ProspectStatus, 'closed'>, number> = {
    new: 0,
    contacted: 1,
    replied: 2,
    meeting_booked: 3,
  };
  return order[to] > order[from];
}
