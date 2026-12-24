
import { z } from 'zod';
import { SubmitFeedbackSchema } from '../schemas/feedback.schema.js';

export class SubmitFeedbackDto {
  static schema = SubmitFeedbackSchema;

  static validate(data: unknown) {
    return SubmitFeedbackSchema.parse(data);
  }
}

export type SubmitFeedbackInput = z.infer<
  typeof SubmitFeedbackSchema
>;
