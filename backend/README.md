
# Feedback Intake Service – Backend

NestJS REST API built with TypeScript and Zod for validating and managing user feedback.

## Overview

The backend accepts freeform feedback text, extracts structured information, validates the extracted data against a Zod contract, and stores the resulting feedback record in memory.

The application exposes APIs to submit feedback, retrieve all feedback records, and retrieve an individual record.

**Current implementation note:** Feedback extraction currently uses a rule-based implementation for offline execution. It does not call an external AI model yet. This will be addressed through the extraction service abstraction.

## Technology Stack

- Node.js
- NestJS
- TypeScript
- Zod
- Vitest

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
│   │   ├── feedback.controller.ts
│   │   ├── feedback.module.ts
│   │   └── feedback.service.ts
│   ├── app.module.ts
│   └── main.ts
└── test/
    └── feedback.acceptance.spec.ts
```

## Prerequisites

- Node.js 22 or later
- npm

## Setup

From the backend directory:

```bash
npm install
```

## Run the Application

Start the development server:

```bash
npm run start:dev
```

The API runs at:

```text
http://localhost:3000
```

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
  "sentiment": "neutral",
  "severity": "high",
  "summary": "The application crashes when I try to submit a payment.",
  "suggestedAction": "Investigate and fix the reported issue.",
  "submittedAt": "2026-12-24T10:00:00.000Z",
  "status": "new"
}
```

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

## Data Storage

Feedback records are currently stored in an in-memory `Map`.

Data is not persisted between application restarts. A database is intentionally excluded from this exercise.

## Testing

Run the acceptance tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Build the application:

```bash
npm run build
```

The targeted acceptance tests cover successful feedback submission and invalid extraction output.

## Design Principles

- Keep controllers thin and delegate business logic to services.
- Use Zod as the contract at system boundaries.
- Keep AI-generated fields separate from application-owned fields.
- Reject invalid extraction results before storing records.
- Keep the implementation small and focused on the assignment requirements.
