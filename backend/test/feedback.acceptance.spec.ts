
import { BadGatewayException, BadRequestException } from '@nestjs/common';
import { describe, it, expect, vi } from 'vitest';

import { FeedbackService } from '../src/feedback/feedback.service.js';
import { FeedbackController } from '../src/feedback/feedback.controller.js';
import { MockExtractorService } from '../src/feedback/extractor.service.js';
import { FeedbackRecordSchema } from '../src/feedback/schemas/feedback.schema.js';

describe('Feedback Intake Acceptance Tests', () => {
    const validExtraction = {
        category: 'bug' as const,
        sentiment: 'negative' as const,
        severity: 'high' as const,
        summary: 'The application crashes when saving a profile.',
        suggestedAction: 'Investigate the profile save operation.',
    };

    it('should create and retrieve a valid feedback record', async () => {
        const extractor = {
            extract: vi.fn().mockResolvedValue(validExtraction),
        } as unknown as MockExtractorService;

        const service = new FeedbackService(extractor);

        const record = await service.create({
            text: 'The application crashes when saving a profile.',
        });

        // Verify the complete record against the Zod contract.
        expect(() => FeedbackRecordSchema.parse(record)).not.toThrow();

        expect(record.id).toBeDefined();
        expect(record.submittedAt).toBeDefined();
        expect(record.category).toBe('bug');
        expect(record.status).toBe('new');

        expect(service.findAll()).toHaveLength(1);
        expect(service.findById(record.id)).toEqual(record);
    });

    it('should reject invalid AI extraction results', async () => {
        const extractor = {
            extract: vi.fn().mockResolvedValue({
                category: 'urgent-ish',
                sentiment: 'angry',
                severity: 'catastrophic',
                summary: '',
                suggestedAction: 'Do something',
            }),
        } as unknown as MockExtractorService;

        const service = new FeedbackService(extractor);

        await expect(
            service.create({
                text: 'The checkout flow is broken.',
            }),
        ).rejects.toBeInstanceOf(BadGatewayException);

        expect(service.findAll()).toHaveLength(0);
    });

    it('should reject invalid user input with a bad request exception', () => {
        const service = new FeedbackService(
            new MockExtractorService(),
        );

        const controller = new FeedbackController(service);

        expect(() => controller.create({ text: '' }))
            .toThrow(BadRequestException);
    });
});
