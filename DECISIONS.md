# Architecture Decisions

## 1. Technology Choices

| Area | Decision | Reason |
|---|---|---|
| Backend | NestJS with TypeScript | Modular structure and maintainable API development |
| Validation | Zod | Runtime validation of incoming requests and extracted data |
| Frontend | React with TypeScript | Component-based dashboard |
| UI | Material UI | Ready-to-use UI components |
| Storage | In-memory Map | Keeps the implementation simple within assignment scope |
| AI Integration | Google Gemini API with a mock extractor | Supports AI-based extraction and offline development/testing |
| Infrastructure | AWS CDK with TypeScript | Infrastructure as code without manual AWS configuration |

## 2. Key Design Decisions

### Application-owned record fields

The application generates the record ID, submission timestamp and initial status.

These fields are not accepted from the extraction provider. This keeps system-managed data consistent and trustworthy.

### Strict validation with Zod

Zod schemas validate incoming feedback and extracted structured data. Invalid extraction results are rejected before records are stored.

### Extraction provider abstraction

The extraction logic is separated from the feedback service through an interface (`IFeedbackExtractor`).

Two implementations are supported:

- **GeminiExtractorService:** Integrates with the Google Gemini API to extract structured information from customer feedback.
- **MockExtractorService:** Uses deterministic keyword-based rules for offline development and testing.

The active provider is selected through the `FEEDBACK_EXTRACTOR` environment variable.

This abstraction keeps the feedback service independent of the extraction provider and makes it easier to switch implementations.

### In-memory storage

A TypeScript `Map` is used to store feedback records, keyed by record ID.

This avoids introducing database setup and keeps the solution within the assignment's scope. Data is lost when the backend restarts.

### Infrastructure choice

AWS Lambda and API Gateway are used to define the serverless REST API architecture.

The infrastructure is defined using AWS CDK. The stack has been synthesized and tested locally but has not been deployed to AWS.

## 3. Trade-offs and Limitations

- The mock extractor uses deterministic keyword-based rules and does not provide genuine AI understanding.
- Gemini extraction provides AI-based feedback analysis but depends on external API availability, quotas, latency and credentials.
- In-memory storage simplifies development but does not provide persistence.
- Authentication and authorization are excluded according to the assignment scope.
- Production monitoring, advanced resilience and CI/CD are not implemented.

## 4. If More Time Were Available

I would:

1. Add persistent storage such as DynamoDB.
2. Add retry, timeout and rate-limiting policies.
3. Expand integration tests for external provider failures.
4. Add monitoring, logging and alerting.
5. Add authentication and authorization if required by the product.
6. Improve production resilience and operational safeguards.