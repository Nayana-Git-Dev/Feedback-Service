# Feedback Intake Service – Backend

NestJS REST API built with TypeScript and Zod for extracting, validating, and managing customer feedback.

## Overview

The backend accepts customer feedback, extracts structured information using Google Gemini AI or a rule-based mock extractor, validates the extracted data against a Zod contract, and stores the resulting feedback record in memory.

The application exposes APIs to submit feedback, retrieve all feedback records, and retrieve an individual feedback record by ID.

The backend supports both AI-powered extraction and offline execution through an extractor service abstraction.

## Technology Stack

- Node.js 22
- NestJS
- TypeScript
- Zod
- Google Gemini API
- Vitest
- Supertest

## Project Structure

```text
backend/
├── src/
│   ├── feedback/
│   │   ├── dto/
│   │   │   └── submit-feedback.dto.ts
│   │   ├── interfaces/
│   │   │   └── feedback.interface.ts
│   │   ├── schemas/
│   │   │   └── feedback.schema.ts
│   │   ├── extractor.service.ts
│   │   ├── gemini-extractor.service.ts
│   │   ├── feedback.controller.ts
│   │   ├── feedback.module.ts
│   │   └── feedback.service.ts
│   ├── create-app.ts
│   ├── lambda.ts
│   ├── app.module.ts
│   └── main.ts
└── test/
    └── feedback.acceptance.spec.ts
```

## Prerequisites

- Node.js 22 or later
- npm
- Google Gemini API key (only when using the Gemini extractor)

## Setup

From the backend directory:

```bash
npm install
```

## Configuration

Create a `.env` file inside the backend directory.

For Google Gemini extraction:

```env
GEMINI_API_KEY=your_gemini_api_key
FEEDBACK_EXTRACTOR=gemini
```

For rule-based mock extraction:

```env
FEEDBACK_EXTRACTOR=mock
```

The mock extractor does not require a Gemini API key.

**Important:** Do not commit the `.env` file or expose API credentials in source control.

## Run the Application

Start the development server:

```bash
npm run start:dev
```

The API runs at:

```text
http://localhost:3000
```

## Feedback Extraction

The backend uses an extractor abstraction (`IFeedbackExtractor`) to support two implementations.

### MockExtractorService

Implemented in `extractor.service.ts`.

- Uses deterministic keyword-based rules.
- Identifies feedback category, sentiment, and severity.
- Generates a summary and suggested action.
- Supports offline development and testing.
- Does not require an external API.

### GeminiExtractorService

Implemented in `gemini-extractor.service.ts`.

- Integrates with the Google Gemini API.
- Extracts structured information from freeform feedback.
- Identifies category, sentiment, and severity.
- Generates a summary and suggested action.

The active extractor implementation is selected using the `FEEDBACK_EXTRACTOR` environment variable.

## API Endpoints

Base URL: `/api/feedback`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/feedback` | Submit new feedback |
| GET | `/api/feedback` | Retrieve all feedback records |
| GET | `/api/feedback/:id` | Retrieve a feedback record by ID |

### Submit Feedback

Request:

```json
{
  "text": "The application crashes when I try to submit a payment."
}
```

Response example:

```json
{
  "id": "generated-uuid",
  "feedbackText": "The application crashes when I try to submit a payment.",
  "category": "bug",
  "sentiment": "negative",
  "severity": "high",
  "summary": "The application crashes during payment submission.",
  "suggestedAction": "Investigate and resolve the payment submission issue.",
  "submittedAt": "2026-12-25T10:00:00.000Z",
  "status": "new"
}
```

Response values are illustrative and depend on the selected extraction provider.

The ID, submission timestamp, original feedback text, and initial status are managed by the application.

### List Feedback

```http
GET /api/feedback
```

Returns all stored feedback records, ordered by submission time.

### Get Feedback by ID

```http
GET /api/feedback/{id}
```

Returns the matching record or a 404 response if it does not exist. Invalid UUIDs return a 400 response.

## Validation and Error Handling

Zod schemas validate:

- Incoming feedback requests.
- Structured extraction results.
- Complete feedback records.

Invalid request data returns HTTP 400.

Invalid extraction output is rejected and returns HTTP 502. Invalid extraction results are not stored.

Extraction provider errors are handled to prevent incomplete or invalid feedback records from being created.

## Data Storage

Feedback records are currently stored in an in-memory `Map`.

- Records are available while the backend instance is running.
- Data is not persisted between application restarts.
- Separate application instances do not share the same in-memory records.

A persistent database could be introduced in a future version.

## Testing

### Run Acceptance Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Run HTTP End-to-End Tests

```bash
npm run test:e2e
```

### Build the Application

```bash
npm run build
```

### Run Lint Checks

```bash
npm run lint
```

The backend tests cover feedback submission, extraction, validation, and error handling.

Gemini integration tests use a mocked Google GenAI client and do not make live API calls.

## Design Principles

- Keep controllers thin and delegate business logic to services.
- Use Zod as the contract at system boundaries.
- Use an extractor abstraction to separate AI integration from business logic.
- Support mock extraction for offline development and testing.
- Keep AI-generated fields separate from application-owned fields.
- Reject invalid extraction results before storing records.
- Keep the implementation small and focused on the assignment requirements.

## Known Limitations

- Feedback records are stored in memory and are not persistent.
- Authentication and authorization are not implemented.
- Production-grade rate limiting is not configured.
- Gemini API availability, quotas, latency, and cost depend on the configured provider and account.

These limitations are documented as part of the project's hardening considerations.