
import { z } from 'zod';

export const FeedbackCategorySchema = z.enum([
  'bug',
  'feature_request',
  'usability',
  'performance',
  'billing',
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
  'critical',
]);

export const FeedbackExtractionSchema = z.object({
  category: FeedbackCategorySchema,
  sentiment: FeedbackSentimentSchema,
  severity: FeedbackSeveritySchema,
  summary: z.string().trim().min(1).max(300),
  suggestedAction: z.string().trim().min(1).max(300),
}).strict();

export const FeedbackRecordSchema =
  FeedbackExtractionSchema.extend({
    id: z.string().uuid(),
    feedbackText: z.string().min(1).max(5000),
    createdAt: z.string().datetime(),
  }).strict();

export const SubmitFeedbackSchema = z.object({
  text: z.string().trim().min(1).max(5000),
}).strict();

export type FeedbackExtraction =
  z.infer<typeof FeedbackExtractionSchema>;

export type FeedbackRecord =
  z.infer<typeof FeedbackRecordSchema>;

export type SubmitFeedback =
  z.infer<typeof SubmitFeedbackSchema>;
