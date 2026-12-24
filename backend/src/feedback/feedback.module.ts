
import { Module } from '@nestjs/common';

import { FeedbackController } from './feedback.controller.js';
import { FeedbackService } from './feedback.service.js';
import { ExtractorService } from './extractor.service.js';

@Module({
  controllers: [FeedbackController],
  providers: [
    FeedbackService,
    ExtractorService,
  ],
})
export class FeedbackModule {}
