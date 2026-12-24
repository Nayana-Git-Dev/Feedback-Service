
import { Injectable } from '@nestjs/common';

import type {
  FeedbackExtraction,
  IFeedbackExtractor,
} from './interfaces/feedback.interface.js';

@Injectable()
export class ExtractorService implements IFeedbackExtractor {
  async extract(feedbackText: string): Promise<FeedbackExtraction> {
    const text = feedbackText.toLowerCase();

    let category: FeedbackExtraction['category'] = 'other';
    let sentiment: FeedbackExtraction['sentiment'] = 'neutral';
    let severity: FeedbackExtraction['severity'] = 'low';

    let suggestedAction = 'Review the submitted feedback.';

    // Identify category.
    if (
      text.includes('bug') ||
      text.includes('error') ||
      text.includes('crash') ||
      text.includes('not working')
    ) {
      category = 'bug';
      severity = 'high';
      suggestedAction = 'Investigate and fix the reported issue.';
    } else if (
      text.includes('feature') ||
      text.includes('please add') ||
      text.includes('would like')
    ) {
      category = 'feature_request';
      suggestedAction = 'Evaluate the requested feature.';
    } else if (
      text.includes('love') ||
      text.includes('great') ||
      text.includes('excellent') ||
      text.includes('thank')
    ) {
      category = 'praise';
      suggestedAction = 'Acknowledge the positive feedback.';
    }

    // Identify sentiment.
    if (
      text.includes('love') ||
      text.includes('great') ||
      text.includes('excellent') ||
      text.includes('thank')
    ) {
      sentiment = 'positive';
    } else if (
      text.includes('bad') ||
      text.includes('hate') ||
      text.includes('terrible') ||
      text.includes('frustrated') ||
      text.includes('disappointed')
    ) {
      sentiment = 'negative';
    }

    // Identify severity.
    if (
      text.includes('urgent') ||
      text.includes('completely broken')
    ) {
      severity = 'high';
    } else if (
      text.includes('slow') ||
      text.includes('performance')
    ) {
      severity = 'medium';
    }

    // Create a short summary.
    let summary = feedbackText.trim();

    if (summary.length > 300) {
      summary = `${summary.substring(0, 297)}...`;
    }

    return {
      category,
      sentiment,
      severity,
      summary,
      suggestedAction,
    };
  }
}
