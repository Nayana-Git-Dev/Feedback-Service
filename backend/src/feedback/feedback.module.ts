import { Module } from '@nestjs/common';
import { FeedbackController } from './feedback.controller.js';
import { FeedbackService } from './feedback.service.js';
import { MockExtractorService } from './extractor.service.js';
import { FEEDBACK_EXTRACTOR } from './interfaces/feedback.interface.js';

@Module({
  controllers: [FeedbackController],
  providers: [
    FeedbackService,
    {
      provide: FEEDBACK_EXTRACTOR,
      useClass: MockExtractorService,
    },
  ],
})
export class FeedbackModule {}