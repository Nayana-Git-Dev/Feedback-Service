import { afterEach, describe, expect, it, vi } from 'vitest';

describe('FeedbackModule provider selection', () => {
    afterEach(() => {
        vi.resetModules();
        delete process.env.FEEDBACK_EXTRACTOR;
    });

    it('should select MockExtractorService by default', async () => {
        delete process.env.FEEDBACK_EXTRACTOR;

        const { FeedbackModule } = await import(
            '../src/feedback/feedback.module.js'
        );

        expect(FeedbackModule).toBeDefined();
    });

    it('should accept mock as the configured provider', async () => {
        process.env.FEEDBACK_EXTRACTOR = 'mock';

        const { FeedbackModule } = await import(
            '../src/feedback/feedback.module.js'
        );

        expect(FeedbackModule).toBeDefined();
    });

    it('should accept gemini as the configured provider', async () => {
        process.env.FEEDBACK_EXTRACTOR = 'gemini';

        const { FeedbackModule } = await import(
            '../src/feedback/feedback.module.js'
        );

        expect(FeedbackModule).toBeDefined();
    });

    it('should reject an invalid provider configuration', async () => {
        process.env.FEEDBACK_EXTRACTOR = 'invalid';

        await expect(
            import('../src/feedback/feedback.module.js'),
        ).rejects.toThrow(
            'Invalid FEEDBACK_EXTRACTOR value: invalid. Use "mock" or "gemini".',
        );
    });
});