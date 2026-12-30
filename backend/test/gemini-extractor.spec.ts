import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

const generateContent = vi.fn();

vi.mock('@google/genai', () => ({
    GoogleGenAI: class {
        models = {
            generateContent,
        };
    },
    Type: {
        OBJECT: 'OBJECT',
        STRING: 'STRING',
    },
}));

import { GeminiExtractorService } from '../src/feedback/gemini-extractor.service.js';

describe('GeminiExtractorService', () => {
    let service: GeminiExtractorService;
    const originalApiKey = process.env.GEMINI_API_KEY;

    beforeEach(() => {
        vi.clearAllMocks();
        process.env.GEMINI_API_KEY = 'test-api-key';
        service = new GeminiExtractorService();
    });

    afterEach(() => {
        if (originalApiKey === undefined) {
            delete process.env.GEMINI_API_KEY;
        } else {
            process.env.GEMINI_API_KEY = originalApiKey;
        }
    });

    it('should extract structured feedback from a Gemini response', async () => {
        const extraction = {
            category: 'bug',
            sentiment: 'negative',
            severity: 'high',
            summary: 'Application crashes when saving.',
            suggestedAction: 'Investigate the save operation.',
        };

        generateContent.mockResolvedValue({
            text: JSON.stringify(extraction),
        });

        const result = await service.extract(
            'The application crashes when saving.',
        );

        expect(result).toEqual(extraction);
        expect(generateContent).toHaveBeenCalledOnce();
        expect(generateContent.mock.calls[0][0].contents).toContain(
            'The application crashes when saving.',
        );
    });

    it('should reject when Gemini returns an empty response', async () => {
        generateContent.mockResolvedValue({ text: undefined });

        await expect(
            service.extract('The application is not working.'),
        ).rejects.toThrow('Unable to extract feedback using Gemini');
    });

    it('should reject malformed JSON returned by Gemini', async () => {
        generateContent.mockResolvedValue({
            text: '{ invalid JSON response',
        });

        await expect(
            service.extract('The application is not working.'),
        ).rejects.toThrow('Unable to extract feedback using Gemini');
    });

    it('should handle Gemini API failures', async () => {
        generateContent.mockRejectedValue(
            new Error('Gemini API unavailable'),
        );

        await expect(
            service.extract('The application is not working.'),
        ).rejects.toThrow('Unable to extract feedback using Gemini');
    });

    it('should require a Gemini API key during initialization', () => {
        delete process.env.GEMINI_API_KEY;

        expect(() => new GeminiExtractorService()).toThrow(
            'GEMINI_API_KEY is not configured',
        );
    });
});
