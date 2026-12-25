# Feedback Intake Service – Plan

## 1. Objective

Build a small Feedback Intake Service that accepts user feedback, extracts structured information, validates the extracted content using Zod, and stores valid feedback records in memory.

The exercise focuses on clear boundaries between AI-generated content and application-owned data, contract validation, and targeted acceptance testing.

## 2. Scope

- Accept user feedback through a REST API.
- Extract category, sentiment, severity, summary, and suggested action through an extraction component.
- Support Google Gemini API integration and a rule-based mock extractor.
- Validate extracted content against a Zod schema.
- Generate the record ID, submission timestamp, and initial status within the application.
- Store valid records in memory.
- Provide APIs to submit, list, and retrieve feedback.
- Build a minimal React dashboard with feedback records and aggregate views.
- Define AWS serverless infrastructure using AWS CDK without deploying it.

## 3. Out of Scope

- Authentication and authorization.
- Persistent database.
- Actual AWS deployment.
- CI/CD pipelines.
- Containerisation.
- Advanced UI design.
- Production observability stack.
- Exhaustive test coverage.

## 4. Acceptance Criteria

### Scenario 1: Valid feedback submission produces a conforming record

**Given** a user submits valid feedback text
**And** the extraction component returns valid structured content
**When** the feedback is processed
**Then** the application generates a unique ID
**And** generates the submission timestamp
**And** assigns the initial status as `new`
**And** validates the complete record against the FeedbackRecord schema
**And** stores and returns the valid record.

### Scenario 2: Extraction component returns invalid structured content

**Given** a user submits valid feedback text
**And** the extraction component returns content that does not satisfy the extraction schema
**When** the feedback is processed
**Then** Zod validation rejects the response
**And** no invalid record is stored
**And** the API returns an appropriate error response.

## 5. Risks

- AI may return malformed or unexpected structured output.
- AI provider availability, latency, and API limits may affect extraction.
- In-memory storage loses records when the application restarts.
- AI-generated summaries and severity classifications may be inaccurate.
- External AI integration introduces configuration and API-key management requirements.
- Differences between local development and AWS runtime environments may introduce deployment issues.

## 6. Test-First Approach

The two acceptance scenarios define the primary executable tests.

The tests cover successful record creation and rejection of invalid extraction output.

Although these scenarios guided implementation and testing, a failing test was not committed before the implementation. Therefore, the Git history does not demonstrate a strict test-first development cycle.

## 7. Implementation Status

The current implementation includes:

- NestJS REST API for submitting and retrieving feedback.
- Zod validation for incoming requests and extracted content.
- Gemini-based extraction through `GeminiExtractorService`.
- Rule-based mock extraction through `MockExtractorService` for offline development and testing.
- Application-owned record IDs, timestamps, and initial status.
- In-memory feedback storage.
- React dashboard for displaying feedback records and category aggregates.
- AWS CDK infrastructure defining the Lambda function, API Gateway, and CloudWatch logging.

The infrastructure has been synthesized and tested locally but has not been deployed to AWS.

Persistent storage, authentication, production observability, and other production-readiness improvements remain outside the current implementation scope.
