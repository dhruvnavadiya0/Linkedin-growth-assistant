import { z } from 'zod';

export const businessProfileInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Business name must be at least 2 characters')
    .max(120, 'Business name must be at most 120 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000),
  services: z
    .string()
    .trim()
    .min(5, 'Services / value proposition must be at least 5 characters')
    .max(1500),
  target_customer: z
    .string()
    .trim()
    .min(5, 'Target customer must be at least 5 characters')
    .max(1000),
  geography: z.string().trim().max(240).optional().nullable(),
  tone: z
    .string()
    .trim()
    .min(2, 'Tone must be at least 2 characters')
    .max(60)
    .default('consultative'),
  cta: z.string().trim().max(300).optional().nullable(),
});

export const businessProfileUpdateSchema = businessProfileInputSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

export type BusinessProfileInput = z.infer<typeof businessProfileInputSchema>;
export type BusinessProfileUpdate = z.infer<typeof businessProfileUpdateSchema>;
