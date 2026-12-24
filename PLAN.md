# Feedback Intake Service – Plan

## 1. Objective

Build a small Feedback Intake Service that accepts freeform user feedback, extracts structured information, validates the extracted content using Zod, and stores valid feedback records in memory.

The exercise focuses on clear boundaries between model-generated content and application-owned data, contract validation, and targeted acceptance testing.

## 2. Scope

- Accept freeform feedback through a REST API.
- Extract category, sentiment, severity, summary, and suggested action through an extraction component backed by an AI model.
- Validate extracted content against a Zod schema.
- Generate record ID, submission timestamp, and initial status within the application.
- Store valid records in memory.
- Provide APIs to submit, list, and retrieve feedback.
- Build a minimal React dashboard with an aggregate view.
- Define AWS infrastructure using AWS CDK without deploying it.

## 3. Out of Scope

- Authentication and authorisation.
- Persistent database.
- Actual AWS deployment.
- CI/CD pipelines.
- Containerisation.
- Advanced UI design.
- Production observability stack.
- Exhaustive test coverage.

## 4. Acceptance Criteria

### Scenario 1: Valid feedback submission produces a conforming record

Given a user submits valid feedback text  
And the extraction component returns valid structured content  
When the feedback is processed  
Then the application generates a unique ID  
And generates the submission timestamp  
And assigns the initial status as "new"  
And validates the complete record against the FeedbackRecord schema  
And stores and returns the valid record.

### Scenario 2: Extraction component returns invalid structured content

Given a user submits valid feedback text  
And the extraction component returns content that does not satisfy the extraction schema  
When the feedback is processed  
Then Zod validation rejects the response  
And no invalid record is stored  
And the API returns an appropriate error response.

## 5. Risks

- AI may return malformed or unexpected structured output.
- AI provider availability, latency, and API limits may affect extraction.
- In-memory storage loses records when the application restarts.
- AI-generated summaries and severity classifications may be inaccurate.
- External AI integration introduces configuration and API-key management requirements.

## 6. Test-First Approach

The two acceptance scenarios define the primary executable tests.

The tests cover successful record creation and rejection of invalid extraction output.

Test-first implementation evidence should be documented accurately using the Git commit history. If a failing test was not committed before implementation, this should be acknowledged rather than claiming TDD evidence that is not present.

## 7. Implementation Status

The current implementation provides the NestJS API, Zod validation, in-memory storage, React dashboard, and AWS CDK infrastructure.

The current extractor is rule-based and does not yet make an external AI model call. AI-provider integration and alignment of the infrastructure with the non-containerisation constraint remain outstanding.