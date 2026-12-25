
import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';

import { SubmitFeedbackSchema } from '../schemas/feedback.schema.js';

export class SubmitFeedbackDto {
  static schema = SubmitFeedbackSchema;

  static validate(data: unknown) {
    const result = SubmitFeedbackSchema.safeParse(data);

    if (!result.success) {
      throw new BadRequestException({
        message: 'Invalid feedback submission',
        errors: result.error.issues,
      });
    }

    return result.data;
  }
}

export type SubmitFeedbackInput = z.infer<
  typeof SubmitFeedbackSchema
>;
