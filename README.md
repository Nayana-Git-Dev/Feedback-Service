# Feedback Intake Service

A full-stack application that accepts customer feedback, uses AI to extract structured information, validates the results against a Zod contract, and displays feedback records through a dashboard.

## Technology Stack

**Backend**
- Node.js 22
- NestJS
- TypeScript
- Zod
- Google Gemini API
- Vitest
- Supertest

**Frontend**
- React
- TypeScript
- Vite
- Material UI

**Infrastructure**
- AWS CDK
- AWS Lambda (Node.js 22)
- Amazon API Gateway
- Amazon CloudWatch Logs

## Project Structure

```text
Feedback-Intake-Service/
├── backend/
│   ├── src/
│   │   ├── feedback/
│   │   │   ├── dto/
│   │   │   │   └── submit-feedback.dto.ts
│   │   │   ├── interfaces/
│   │   │   │   └── feedback.interface.ts
│   │   │   ├── schemas/
│   │   │   │   └── feedback.schema.ts
│   │   │   ├── extractor.service.ts
│   │   │   ├── feedback.module.ts
│   │   │   ├── gemini-extractor.service.ts
│   │   │   ├── feedback.controller.ts
│   │   │   └── feedback.service.ts
│   │   ├── app.module.ts
│   │   ├── create-app.ts
│   │   ├── lambda.ts
│   │   └── main.ts
│   └── test/
├── frontend/
│   └── src/
│       ├── App.css
│       ├── App.tsx
│       ├── index.css
│       └── main.tsx
├── infra/
│   ├── bin/
│   ├── lib/
│   └── test/
├── PLAN.md
├── HARDENING.md
├── DECISIONS.md
└── README.md
```

## Application Features

- Submit customer feedback.
- Extract category, sentiment, severity, summary, and suggested action using Google Gemini.
- Support a rule-based mock extractor for offline development and testing.
- Select the extraction provider using an environment variable.
- Validate incoming requests and extracted output using Zod.
- Generate application-owned UUIDs and submission timestamps.
- Assign an initial feedback status.
- Retrieve all feedback records.
- Retrieve an individual feedback record by ID.
- Display feedback records, summaries, suggested actions, and category counts on the dashboard.

## Architecture

The application consists of three main components:

1. **React dashboard:** Accepts customer feedback and displays structured records and category aggregates.
2. **NestJS API:** Validates requests, coordinates feedback extraction, validates extracted data, creates application-owned record metadata, and manages feedback records.
3. **AWS infrastructure:** Defines the serverless deployment architecture using AWS CDK.

### Feedback Extraction

The backend uses an extractor abstraction (`IFeedbackExtractor`) to support two implementations:

- **GeminiExtractorService:** Calls the Google Gemini API to classify and summarize customer feedback.
- **MockExtractorService:** Uses deterministic keyword-based rules for local development and offline testing.

The active implementation is selected through the `FEEDBACK_EXTRACTOR` environment variable.

The application validates the extraction result against the Zod schema before creating a feedback record. The application itself generates the record ID, submission timestamp, and initial status.

### Data Storage

Feedback records are currently maintained in an in-memory collection. Data is not persisted across backend restarts or separate application instances.

## Run Locally

### Prerequisites

- Node.js 22 or later
- npm
- Google Gemini API key (only when using the Gemini provider)

### 1. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend/` directory:

```env
GEMINI_API_KEY=your_gemini_api_key
FEEDBACK_EXTRACTOR=gemini
```

Replace `your_gemini_api_key` with your own Gemini API key.

To use the mock extractor instead, configure:

```env
FEEDBACK_EXTRACTOR=mock
```

The mock provider does not require an API key.

**Important:** Do not commit the `.env` file or expose your API key in source control.

### 2. Start the Backend

```bash
npm run start:dev
```

Backend URL: `http://localhost:3000`

### 3. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

The frontend communicates with the backend API at:

`http://localhost:3000/api`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/feedback` | Submit feedback |
| GET | `/api/feedback` | Retrieve all feedback records |
| GET | `/api/feedback/:id` | Retrieve feedback by ID |

### Example Submission

**Request**

```json
{
  "text": "The application is currently crashing for the user."
}
```

**Example Response**

```json
{
  "category": "bug",
  "sentiment": "negative",
  "severity": "high",
  "summary": "The application is currently crashing for the user.",
  "suggestedAction": "Investigate crash logs immediately and deploy a hotfix to resolve stability issues.",
  "id": "generated-uuid",
  "submittedAt": "2026-12-25T11:03:32.757Z",
  "status": "new",
  "feedbackText": "The application is currently crashing for the user."
}
```

The response values are illustrative. Actual extraction results depend on the feedback content and the selected provider.

## Testing

### Backend Tests

Run the backend tests:

```bash
cd backend
npm test
```

Run HTTP end-to-end tests:

```bash
npm run test:e2e
```

Build the backend:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

The Gemini integration tests use a mocked Google GenAI client and do not make live API calls.

### Frontend Checks

```bash
cd frontend
npm run lint
npm run build
```

### Infrastructure Tests

```bash
cd infra
npm test
npm run build
npx cdk synth
```

## Infrastructure

AWS infrastructure is defined using AWS CDK in the `infra/` directory.

The CDK stack provisions the following AWS resources:

- **AWS Lambda:** Runs the NestJS backend using the Node.js 22 runtime, with 512 MB memory and a 15-second timeout.
- **Amazon API Gateway:** Provides a REST API with a `prod` deployment stage and integrates with the Lambda function.
- **Amazon CloudWatch Logs:** Stores Lambda logs with a one-week retention period.
- **IAM execution role:** CDK automatically provisions the Lambda execution role and the required permissions for CloudWatch logging.

### API Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/feedback` | Submit feedback |
| GET | `/api/feedback` | Retrieve all feedback records |
| GET | `/api/feedback/{id}` | Retrieve feedback by ID |

The API Gateway configuration also enables CORS for all origins, with GET, POST, and OPTIONS methods.

The Lambda function uses the backend application entry point at `backend/src/lambda.ts`.

The API Gateway URL is exported as a CloudFormation stack output.

The infrastructure has been synthesized and tested locally. **It has not been deployed to AWS.**

## Current Limitations and Future Improvements

- Feedback records are stored in memory and are lost when the backend restarts.
- Authentication and authorization are not implemented.
- Production-grade rate limiting and API quotas are not configured.
- SQL Server integration would be required for persistent feedback storage and durable records.
- Gemini API availability, quotas, latency, and cost depend on the configured provider and account.
- Additional monitoring, alerting, and operational safeguards would be needed for production use.

These limitations are documented as part of the hardening and decision-making process.

## Supporting Documentation

- `PLAN.md` – Scope, risks, and acceptance criteria.
- `HARDENING.md` – Current safeguards and future production considerations.
- `DECISIONS.md` – Technical decisions, trade-offs, and known limitations.