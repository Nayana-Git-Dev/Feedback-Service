
import { Module } from '@nestjs/common';

import { FeedbackController } from './feedback.controller.js';
import { FeedbackService } from './feedback.service.js';
import { MockExtractorService } from './extractor.service.js';
import { GeminiExtractorService } from './gemini-extractor.service.js';
import { FEEDBACK_EXTRACTOR } from './interfaces/feedback.interface.js';

const extractorMode = process.env.FEEDBACK_EXTRACTOR ?? 'mock';

const extractorProviders = {
    mock: MockExtractorService,
    gemini: GeminiExtractorService,
};

if (!(extractorMode in extractorProviders)) {
    throw new Error(
        `Invalid FEEDBACK_EXTRACTOR value: ${extractorMode}. Use "mock" or "gemini".`,
    );
}

const selectedExtractor =
    extractorProviders[extractorMode as keyof typeof extractorProviders];

@Module({
    controllers: [FeedbackController],
    providers: [
        FeedbackService,
        selectedExtractor,
        {
            provide: FEEDBACK_EXTRACTOR,
            useExisting: selectedExtractor,
        },
    ],
})
export class FeedbackModule { }
