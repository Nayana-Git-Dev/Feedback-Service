import {
    BadGatewayException,
    BadRequestException,
    NotFoundException,
} from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FeedbackService } from '../src/feedback/feedback.service.js';
import { FeedbackController } from '../src/feedback/feedback.controller.js';
import type { IFeedbackExtractor } from '../src/feedback/interfaces/feedback.interface.js';
import { FeedbackRecordSchema } from '../src/feedback/schemas/feedback.schema.js';

describe('Feedback Intake Acceptance Tests', () => {
    const validExtraction = {
        category: 'bug' as const,
        sentiment: 'negative' as const,
        severity: 'high' as const,
        summary: 'The application crashes when saving a profile.',
        suggestedAction: 'Investigate the profile save operation.',
    };

    afterEach(() => {
        vi.useRealTimers();
    });

    const createService = (extraction = validExtraction) => {
        const extractor: IFeedbackExtractor = {
            extract: vi.fn().mockResolvedValue(extraction),
        };

        return {
            service: new FeedbackService(extractor),
            extractor,
        };
    };

    it('should create, validate, store, and retrieve a valid feedback record', async () => {
        const { service, extractor } = createService();

        const record = await service.create({
            text: '  The application crashes when saving a profile.  ',
        });

        expect(() => FeedbackRecordSchema.parse(record)).not.toThrow();
        expect(record.id).toMatch(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        );
        expect(Number.isNaN(Date.parse(record.submittedAt))).toBe(false);
        expect(record.feedbackText).toBe(
            'The application crashes when saving a profile.',
        );
        expect(record.category).toBe('bug');
        expect(record.status).toBe('new');
        expect(extractor.extract).toHaveBeenCalledWith(
            'The application crashes when saving a profile.',
        );
        expect(service.findAll()).toHaveLength(1);
        expect(service.findById(record.id)).toEqual(record);
    });

    it('should reject empty, whitespace-only, and over-limit user input', () => {
        const { service, extractor } = createService();
        const controller = new FeedbackController(service);

        expect(() => controller.create({ text: '' })).toThrow(
            BadRequestException,
        );
        expect(() => controller.create({ text: '    ' })).toThrow(
            BadRequestException,
        );
        expect(() => controller.create({ text: 'a'.repeat(5001) })).toThrow(
            BadRequestException,
        );
        expect(extractor.extract).not.toHaveBeenCalled();
    });

    it.each([
        [
            'unsupported enum values',
            {
                category: 'urgent-ish',
                sentiment: 'angry',
                severity: 'catastrophic',
                summary: 'A problem occurred.',
                suggestedAction: 'Investigate it.',
            },
        ],
        [
            'missing required fields',
            {
                category: 'bug',
                sentiment: 'negative',
                severity: 'high',
                summary: 'A problem occurred.',
            },
        ],
        [
            'unexpected properties',
            {
                ...validExtraction,
                extraField: 'not allowed',
            },
        ],
    ])('should reject extraction output with %s and not store a record', async (_description, extraction) => {
        const { service } = createService(extraction as never);

        await expect(
            service.create({ text: 'The application crashes.' }),
        ).rejects.toBeInstanceOf(BadGatewayException);

        expect(service.findAll()).toHaveLength(0);
    });

    it('should store multiple records with unique IDs and return newest first', async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-12-30T10:00:00.000Z'));

        const { service } = createService();

        const first = await service.create({ text: 'First feedback.' });

        vi.setSystemTime(new Date('2026-12-30T10:00:01.000Z'));
        const second = await service.create({ text: 'Second feedback.' });

        vi.setSystemTime(new Date('2026-12-30T10:00:02.000Z'));
        const third = await service.create({ text: 'Third feedback.' });

        const records = service.findAll();

        expect(new Set([first.id, second.id, third.id]).size).toBe(3);
        expect(records.map((record) => record.id)).toEqual([
            third.id,
            second.id,
            first.id,
        ]);
    });

    it('should throw NotFoundException when a feedback ID does not exist', () => {
        const { service } = createService();

        expect(() =>
            service.findById('00000000-0000-4000-8000-000000000000'),
        ).toThrow(NotFoundException);
    });

    it('should handle extraction component failures without storing a record', async () => {
        const extractor: IFeedbackExtractor = {
            extract: vi.fn().mockRejectedValue(
                new Error('Extraction service unavailable'),
            ),
        };
        const service = new FeedbackService(extractor);

        await expect(
            service.create({
                text: 'The application crashes when saving a profile.',
            }),
        ).rejects.toBeInstanceOf(BadGatewayException);

        expect(service.findAll()).toHaveLength(0);
        expect(extractor.extract).toHaveBeenCalledOnce();
    });
});
