
import type {
  FeedbackExtraction,
  FeedbackRecord,
} from '../schemas/feedback.schema.js';

// Represents the structured information extracted from feedback.
export type {
  FeedbackExtraction,
  FeedbackRecord,
};

// Contract for feedback extraction.
export interface IFeedbackExtractor {
  extract(feedbackText: string): Promise<FeedbackExtraction>;
}
