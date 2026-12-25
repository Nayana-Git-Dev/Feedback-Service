import { Injectable } from '@nestjs/common';

import type { IFeedbackExtractor } from './interfaces/feedback.interface.js';
import type { FeedbackExtraction } from './schemas/feedback.schema.js';

@Injectable()
export class MockExtractorService implements IFeedbackExtractor {
    async extract(feedbackText: string): Promise<FeedbackExtraction> {
        const text = feedbackText.trim();

        const isBug = /crash|error|broken|fail|not working|issue/i.test(text);

        const isFeatureRequest = /feature|please add|would like|request/i.test(text);

        const isPositive = /love|great|excellent|thank|good|awesome/i.test(text);

        const isUrgent = /urgent|critical|completely broken/i.test(text);

        let category: FeedbackExtraction['category'] = 'other';
        let sentiment: FeedbackExtraction['sentiment'] = 'neutral';
        let severity: FeedbackExtraction['severity'] = 'low';
        let suggestedAction = 'Review the submitted feedback';

        if (isBug) {
            category = 'bug';
            severity = isUrgent ? 'high' : 'medium';
            suggestedAction = 'Investigate and resolve the reported issue';
        } else if (isFeatureRequest) {
            category = 'feature_request';
            suggestedAction = 'Evaluate the feature request';
        } else if (isPositive) {
            category = 'praise';
            sentiment = 'positive';
            suggestedAction = 'Share the positive feedback with the team';
        }

        if (isBug && /terrible|frustrated|disappointed/i.test(text)) {
            sentiment = 'negative';
        }

        return {
            category,
            sentiment,
            severity,
            summary: text.slice(0, 280),
            suggestedAction,
        };
    }
}