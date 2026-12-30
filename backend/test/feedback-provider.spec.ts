import { Test } from '@nestjs/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

const originalExtractorMode = process.env.FEEDBACK_EXTRACTOR;
const originalGeminiApiKey = process.env.GEMINI_API_KEY;

async function loadSelectedExtractor(mode?: string) {
    vi.resetModules();

    if (mode === undefined) {
        delete process.env.FEEDBACK_EXTRACTOR;
    } else {
        process.env.FEEDBACK_EXTRACTOR = mode;
    }

    if (mode === 'gemini') {
        process.env.GEMINI_API_KEY = 'test-api-key';
    }

    const { FeedbackModule } = await import(
        '../src/feedback/feedback.module.js'
    );
    const { FEEDBACK_EXTRACTOR } = await import(
        '../src/feedback/interfaces/feedback.interface.js'
    );
    const { MockExtractorService } = await import(
        '../src/feedback/extractor.service.js'
    );
    const { GeminiExtractorService } = await import(
        '../src/feedback/gemini-extractor.service.js'
    );

    const moduleRef = await Test.createTestingModule({
        imports: [FeedbackModule],
    }).compile();

    return {
        moduleRef,
        extractor: moduleRef.get(FEEDBACK_EXTRACTOR),
        MockExtractorService,
        GeminiExtractorService,
    };
}

describe('FeedbackModule provider selection', () => {
    afterEach(() => {
        vi.resetModules();

        if (originalExtractorMode === undefined) {
            delete process.env.FEEDBACK_EXTRACTOR;
        } else {
            process.env.FEEDBACK_EXTRACTOR = originalExtractorMode;
        }

        if (originalGeminiApiKey === undefined) {
            delete process.env.GEMINI_API_KEY;
        } else {
            process.env.GEMINI_API_KEY = originalGeminiApiKey;
        }
    });

    it('should use MockExtractorService when no provider is configured', async () => {
        const {
            moduleRef,
            extractor,
            MockExtractorService,
        } = await loadSelectedExtractor();

        try {
            expect(extractor).toBeInstanceOf(MockExtractorService);
        } finally {
            await moduleRef.close();
        }
    });

    it('should use MockExtractorService when mock is configured', async () => {
        const {
            moduleRef,
            extractor,
            MockExtractorService,
        } = await loadSelectedExtractor('mock');

        try {
            expect(extractor).toBeInstanceOf(MockExtractorService);
        } finally {
            await moduleRef.close();
        }
    });

    it('should use GeminiExtractorService when gemini is configured', async () => {
        const {
            moduleRef,
            extractor,
            GeminiExtractorService,
        } = await loadSelectedExtractor('gemini');

        try {
            expect(extractor).toBeInstanceOf(GeminiExtractorService);
        } finally {
            await moduleRef.close();
        }
    });

    it('should reject an unsupported provider configuration', async () => {
        await expect(
            loadSelectedExtractor('invalid'),
        ).rejects.toThrow(
            'Invalid FEEDBACK_EXTRACTOR value: invalid. Use "mock" or "gemini".',
        );
    });
});