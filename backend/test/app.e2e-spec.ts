
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from 'vitest';

describe('Feedback API (e2e)', () => {
  let app: INestApplication;
  let createdFeedbackId: string;
  let previousExtractorMode: string | undefined;

  beforeAll(async () => {
    // Ensure E2E tests use the deterministic mock extractor.
    previousExtractorMode = process.env.FEEDBACK_EXTRACTOR;
    process.env.FEEDBACK_EXTRACTOR = 'mock';

    // Import after setting the environment variable because
    // FeedbackModule reads it when the module is loaded.
    const { createApp } = await import('../src/create-app.js');

    app = await createApp();
    await app.listen(0);
  });

  afterAll(async () => {
    await app?.close();

    if (previousExtractorMode === undefined) {
      delete process.env.FEEDBACK_EXTRACTOR;
    } else {
      process.env.FEEDBACK_EXTRACTOR = previousExtractorMode;
    }
  });

  it('should submit feedback through POST /api/feedback', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/feedback')
      .send({
        text: 'The application crashes whenever I save a customer record.',
      })
      .expect(201);

    expect(response.body).toMatchObject({
      status: 'new',
      feedbackText:
        'The application crashes whenever I save a customer record.',
    });

    expect(response.body.id).toBeDefined();
    expect(response.body.submittedAt).toBeDefined();
    expect(response.body.category).toBeDefined();
    expect(response.body.sentiment).toBeDefined();
    expect(response.body.severity).toBeDefined();
    expect(response.body.summary).toBeDefined();
    expect(response.body.suggestedAction).toBeDefined();

    createdFeedbackId = response.body.id;
  });

  it('should retrieve all feedback through GET /api/feedback', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/feedback')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].id).toBe(createdFeedbackId);
  });

  it('should retrieve feedback by ID through GET /api/feedback/:id', async () => {
    const response = await request(app.getHttpServer())
      .get(`/api/feedback/${createdFeedbackId}`)
      .expect(200);

    expect(response.body.id).toBe(createdFeedbackId);
    expect(response.body.status).toBe('new');
  });

  it('should reject invalid feedback input with HTTP 400', async () => {
    await request(app.getHttpServer())
      .post('/api/feedback')
      .send({ text: '' })
      .expect(400);
  });

  it('should reject an invalid UUID with HTTP 400', async () => {
    await request(app.getHttpServer())
      .get('/api/feedback/invalid-id')
      .expect(400);
  });

  it('should return HTTP 404 when feedback does not exist', async () => {
    await request(app.getHttpServer())
      .get('/api/feedback/00000000-0000-4000-8000-000000000000')
      .expect(404);
  });
});
