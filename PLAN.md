# Feedback Intake Service – Plan

## 1. Objective

Build a small feedback intake service that accepts freeform user feedback, extracts structured information using an AI model, validates the response using Zod and stores valid records in memory.

## 2. Scope

- Accept freeform feedback through a REST API.
- Extract category, sentiment, severity, summary and suggested action using AI.
- Validate AI output using Zod.
- Generate record ID, submission timestamp and initial status within the application.
- Store valid records in memory.
- Provide APIs to submit, list and retrieve feedback.
- Build a minimal React dashboard with aggregate information.
- Define AWS infrastructure using AWS CDK.

## 3. Out of Scope

- Authentication and authorization.
- Persistent database.
- Actual AWS deployment.
- CI/CD pipelines.
- Containerization.
- Advanced UI design and observability.

## 4. Acceptance Criteria

### Scenario 1: Valid feedback submission produces a conforming record

Given a user submits valid feedback text  
And the AI model returns valid structured content  
When the feedback is processed  
Then the application generates a unique ID  
And generates the submission timestamp  
And assigns the initial status as "new"  
And validates the complete record against the FeedbackRecord schema  
And stores and returns the valid record.

### Scenario 2: AI model returns invalid structured content

Given a user submits valid feedback text  
And the AI model returns content that does not satisfy the extraction schema  
When the feedback is processed  
Then Zod validation rejects the response  
And no invalid record is stored  
And the API returns an appropriate error response.

## 5. Risks

- AI may return malformed or unexpected structured output.
- AI provider availability and API limits may affect extraction.
- In-memory storage loses records when the application restarts.
- AI-generated summaries and severity classifications may be inaccurate.

## 6. Test-First Approach

Acceptance tests will be written and committed before the corresponding implementation. At least one failing test will be committed before implementing the functionality to demonstrate the TDD approach.