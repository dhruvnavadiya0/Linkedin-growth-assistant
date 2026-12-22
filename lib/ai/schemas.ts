import { z } from 'zod';

export const audienceSegmentOutputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  jobTitles: z.array(z.string().trim().min(2).max(80)).min(1).max(6),
  industries: z.array(z.string().trim().min(2).max(80)).min(1).max(6),
  companySizes: z.array(z.string().trim().min(2).max(60)).min(1).max(4),
  searchKeywords: z.array(z.string().trim().min(2).max(80)).min(2).max(8),
  searchQueries: z.array(z.string().trim().min(3).max(160)).min(1).max(5),
  painPoints: z.array(z.string().trim().min(5).max(200)).min(1).max(5),
  researchQuestions: z.array(z.string().trim().min(5).max(200)).min(1).max(5),
});

export const audienceStrategyOutputSchema = z.object({
  segments: z.array(audienceSegmentOutputSchema).length(3),
});

export const contentIdeaItemSchema = z.object({
  title: z.string().trim().min(3).max(160),
  hook: z.string().trim().min(5).max(300),
  angle: z.string().trim().min(5).max(400),
  cta: z.string().trim().min(3).max(200),
});

export const contentIdeasOutputSchema = z.object({
  ideas: z.array(contentIdeaItemSchema).length(5),
});

export const fullPostOutputSchema = z.object({
  title: z.string().trim().min(3).max(160),
  body: z.string().trim().min(40).max(3000),
});

export const outreachMessageItemSchema = z.object({
  kind: z.enum(['connection_note', 'opening_message', 'follow_up_1', 'follow_up_2']),
  body: z.string().trim().min(15).max(1200),
});

export const outreachSequenceOutputSchema = z
  .object({
    messages: z.array(outreachMessageItemSchema).length(4),
  })
  .refine(
    (data) => {
      const kinds = new Set(data.messages.map((m) => m.kind));
      return (
        kinds.has('connection_note') &&
        kinds.has('opening_message') &&
        kinds.has('follow_up_1') &&
        kinds.has('follow_up_2')
      );
    },
    { message: 'Outreach sequence must contain exactly one of each required kind' }
  );

export type AudienceStrategyOutput = z.infer<typeof audienceStrategyOutputSchema>;
export type ContentIdeasOutput = z.infer<typeof contentIdeasOutputSchema>;
export type FullPostOutput = z.infer<typeof fullPostOutputSchema>;
export type OutreachSequenceOutput = z.infer<typeof outreachSequenceOutputSchema>;
