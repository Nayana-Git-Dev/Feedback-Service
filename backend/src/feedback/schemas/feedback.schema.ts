
import { z } from 'zod';

// Categories returned by the extraction model.
export const FeedbackCategorySchema = z.enum([
  'bug',
  'feature_request',
  'praise',
  'other',
]);

export const FeedbackSentimentSchema = z.enum([
  'positive',
  'neutral',
  'negative',
]);

export const FeedbackSeveritySchema = z.enum([
  'low',
  'medium',
  'high',
]);

// Status is managed by our application, not the AI model.
export const FeedbackStatusSchema = z.enum([
  'new',
  'triaged',
  'resolved',
]);

// Fields that the extraction model is responsible for.
export const FeedbackExtractionSchema = z.object({
  category: FeedbackCategorySchema,
  sentiment: FeedbackSentimentSchema,
  severity: FeedbackSeveritySchema,
  summary: z.string().trim().min(1).max(300),
  suggestedAction: z.string().trim().min(1).max(300),
}).strict();

// Complete record created and managed by our application.
export const FeedbackRecordSchema =
  FeedbackExtractionSchema.extend({
    id: z.string().uuid(),
    submittedAt: z.string().datetime(),
    status: FeedbackStatusSchema,
    feedbackText: z.string().min(1).max(5000),
  }).strict();

// Incoming API request.
export const SubmitFeedbackSchema = z.object({
  text: z.string().trim().min(1).max(5000),
}).strict();

// TypeScript types inferred directly from Zod.
export type FeedbackExtraction =
  z.infer<typeof FeedbackExtractionSchema>;

export type FeedbackRecord =
  z.infer<typeof FeedbackRecordSchema>;

export type SubmitFeedback =
  z.infer<typeof SubmitFeedbackSchema>;
