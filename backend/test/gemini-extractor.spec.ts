import { beforeEach, describe, expect, it, vi } from 'vitest';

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

    beforeEach(() => {
        vi.clearAllMocks();
        process.env.GEMINI_API_KEY = 'test-api-key';
        service = new GeminiExtractorService();
    });

    it('should extract structured feedback from Gemini response', async () => {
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
    });

    it('should reject when Gemini returns an empty response', async () => {
        generateContent.mockResolvedValue({
            text: undefined,
        });

        await expect(
            service.extract('The application is not working.'),
        ).rejects.toThrow('Unable to extract feedback using Gemini');

        expect(generateContent).toHaveBeenCalledOnce();
    });

    it('should handle Gemini API failures', async () => {
        generateContent.mockRejectedValue(
            new Error('Gemini API unavailable'),
        );

        await expect(
            service.extract('The application is not working.'),
        ).rejects.toThrow('Unable to extract feedback using Gemini');

        expect(generateContent).toHaveBeenCalledOnce();
    });

});