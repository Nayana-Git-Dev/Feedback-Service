import type {
  FeedbackExtraction,
  FeedbackRecord,
} from '../schemas/feedback.schema.js';

export type { FeedbackExtraction, FeedbackRecord };

export interface IFeedbackExtractor {
  extract(feedbackText: string): Promise<FeedbackExtraction>;
}

export const FEEDBACK_EXTRACTOR = Symbol('FEEDBACK_EXTRACTOR');