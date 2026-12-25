
import {
  Inject,
  Injectable,
  NotFoundException,
  BadGatewayException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';

import {
  FEEDBACK_EXTRACTOR,
  type IFeedbackExtractor,
  type FeedbackExtraction,
  type FeedbackRecord,
} from './interfaces/feedback.interface.js';

import {
  FeedbackExtractionSchema,
  FeedbackRecordSchema,
} from './schemas/feedback.schema.js';

import type { SubmitFeedbackInput } from './dto/submit-feedback.dto.js';

@Injectable()
export class FeedbackService {
  private readonly feedbackStore = new Map<string, FeedbackRecord>();

  constructor(
    @Inject(FEEDBACK_EXTRACTOR)
    private readonly extractorService: IFeedbackExtractor,
  ) { }

  // Submit new feedback.
  async create(input: SubmitFeedbackInput): Promise<FeedbackRecord> {
    const feedbackText = input.text.trim();

    // Extract and validate structured information.
    let extraction: FeedbackExtraction;

    try {
      const rawExtraction =
        await this.extractorService.extract(feedbackText);

      extraction = FeedbackExtractionSchema.parse(rawExtraction);
    } catch {
      throw new BadGatewayException(
        'Feedback extraction failed or returned invalid data.',
      );
    }

    // Application owns ID and timestamp.
    const record = FeedbackRecordSchema.parse({
      ...extraction,
      id: randomUUID(),
      feedbackText,
      submittedAt: new Date().toISOString(),
      status: 'new',
    });

    this.feedbackStore.set(record.id, record);

    return record;
  }

  // Get all feedback records.
  findAll(): FeedbackRecord[] {
    return Array.from(this.feedbackStore.values()).sort(
      (a, b) =>
        new Date(b.submittedAt).getTime() -
        new Date(a.submittedAt).getTime(),
    );
  }

  // Get feedback by ID.
  findById(id: string): FeedbackRecord {
    const record = this.feedbackStore.get(id);

    if (!record) {
      throw new NotFoundException(
        `Feedback with ID ${id} not found`,
      );
    }

    return record;
  }
}
