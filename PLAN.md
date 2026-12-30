# Feedback Intake Service – Plan

## 1. Objective

Build a small Feedback Intake Service that accepts user feedback, extracts structured information, validates the extracted content using Zod, and stores valid feedback records in memory.

The exercise focuses on clear boundaries between AI-generated content and application-owned data, contract validation, and targeted acceptance testing.

## 2. Scope

- Accept user feedback through a REST API.
- Extract category, sentiment, severity, summary, and suggested action through an extraction component.
- Support Google Gemini API integration and a rule-based mock extractor.
- Validate incoming requests and extracted content against Zod schemas.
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

The following scenarios describe the main expected application behaviours.

### Feature: Feedback Intake and Validation

```gherkin
Feature: Feedback Intake and Validation

  Scenario: Valid feedback submission produces a conforming record
    Given a user submits valid feedback text
    And the configured extraction component returns valid structured content
    When the feedback is submitted through the service
    Then the application generates a unique ID
    And generates the submission timestamp
    And assigns the initial status as "new"
    And validates the complete record against the FeedbackRecord schema
    And stores and returns the valid record
    And the record can be retrieved by its ID

  Scenario: Invalid user input is rejected
    Given a user submits empty, whitespace-only, or over-limit feedback text
    When the API validates the submission
    Then the request is rejected with HTTP 400
    And the extraction component is not called
    And no feedback record is created

  Scenario: Invalid extraction output is rejected
    Given a user submits valid feedback text
    And the extraction component returns unsupported values, missing required fields, or unexpected properties
    When the service validates the extraction result against the strict Zod schema
    Then the extraction result is rejected
    And the service returns an appropriate extraction error
    And no invalid feedback record is stored

  Scenario: Extraction component failures are handled gracefully
    Given a user submits valid feedback text
    And the configured extraction component fails while processing the feedback
    When the feedback service attempts to extract structured content
    Then the service handles the extraction failure
    And returns an appropriate error response
    And no feedback record is stored

  Scenario: Feedback records can be listed and retrieved
    Given multiple valid feedback records have been submitted
    When the user requests all feedback records
    Then the API returns the stored records in newest-first order
    And each record can be retrieved using its ID
    And an invalid ID returns HTTP 400
    And a valid but unknown ID returns HTTP 404

  Scenario: The configured extraction provider is selected
    Given the application starts without an explicit provider setting
    When the extraction provider is resolved
    Then the mock extractor is selected by default
    When FEEDBACK_EXTRACTOR is configured as "mock"
    Then the mock extractor is selected
    When FEEDBACK_EXTRACTOR is configured as "gemini"
    Then the Gemini extractor is selected
    When an unsupported provider setting is configured
    Then the application rejects the configuration
```

## 5. Risks

- AI may return malformed or unexpected structured output.
- AI provider availability, latency, and API limits may affect extraction.
- In-memory storage loses records when the application restarts or when a different runtime instance handles a request.
- AI-generated summaries and severity classifications may be inaccurate.
- External AI integration introduces configuration and API-key management requirements.
- Differences between local development and AWS runtime environments may introduce deployment issues.

## 6. Test-First Approach

The six scenarios define the primary expected behaviours and guide implementation and testing.

The existing test suites cover:

- Successful feedback creation, application-owned metadata, Zod validation, storage, and retrieval.
- Rejection of invalid request input and invalid extraction output.
- Handling extraction component failures without storing an invalid record.
- Listing records in newest-first order and handling missing records.
- Extractor provider selection based on environment configuration.
- Gemini response parsing and handling of provider/configuration failures.
- HTTP behaviour for successful submissions, retrieval, and client errors, including HTTP 400 and 404 responses.

The acceptance tests use mocked extraction components to test service behaviour independently of the external AI provider.

The Gemini SDK is mocked in unit tests, so no live Gemini API call is required to run the test suite.

Although these scenarios guided implementation and testing, a failing test was not committed before the implementation. Therefore, the Git history does not demonstrate a strict test-first development cycle.

## 7. Implementation Status

The current implementation includes:

- NestJS REST API for submitting and retrieving feedback.
- Zod validation for incoming requests, extraction results, and complete feedback records.
- Gemini-based extraction through `GeminiExtractorService`.
- Rule-based mock extraction through `MockExtractorService` for offline development and testing.
- Environment-based selection of the extraction provider, with mock as the default.
- Application-owned record IDs, timestamps, and initial status.
- In-memory feedback storage with newest-first retrieval.
- React dashboard for displaying feedback records and category aggregates.
- AWS CDK infrastructure defining the Lambda function, API Gateway, and CloudWatch logging.

The infrastructure has been synthesized and tested locally but has not been deployed to AWS.

Persistent storage, authentication, production observability, and other production-readiness improvements remain outside the current implementation scope.