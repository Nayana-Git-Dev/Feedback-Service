# Architecture Decisions

## 1. Technology Choices

| Area | Decision | Reason |
|---|---|---|
| Backend | NestJS with TypeScript | Modular structure and maintainable API development |
| Validation | Zod | Runtime validation of incoming requests and extracted data |
| Frontend | React with TypeScript | Component-based dashboard |
| UI | Material UI | Ready-to-use UI components |
| Storage | In-memory Map | Keeps the implementation simple within assignment scope |
| Infrastructure | AWS CDK with TypeScript | Infrastructure as code without manual AWS configuration |

## 2. Key Design Decisions

### Application-owned record fields

The application generates the record ID, submission timestamp and initial status.

These fields are not accepted from the extraction provider. This keeps system-managed data consistent and trustworthy.

### Strict validation with Zod

Zod schemas validate incoming feedback and extracted structured data. Invalid extraction results are rejected before records are stored.

### Extraction provider abstraction

The extraction logic is separated from the feedback service through an interface.

A mock extractor will be used for offline execution and testing. This allows a real AI provider to be integrated later without coupling the feedback service to a particular provider.

**AI limitation:** The current implementation does not call an external AI model. The mock response simulates the expected structured extraction output.

### In-memory storage

A JavaScript Map is used to store feedback records.

This avoids introducing database setup and keeps the solution within the assignment's scope. Data is lost when the backend restarts.

### Infrastructure choice

AWS Lambda and API Gateway are the preferred infrastructure components for the lightweight REST API.

The infrastructure will be defined using AWS CDK. The stack will be synthesized locally and will not be deployed to AWS.

## 3. Trade-offs and Limitations

- Mock extraction avoids external API credentials but does not provide genuine AI understanding.
- In-memory storage simplifies development but does not provide persistence.
- Authentication and authorization are excluded according to the assignment scope.
- Production monitoring, advanced resilience and CI/CD are not implemented.

## 4. If More Time Were Available

I would:

1. Integrate an actual AI provider with structured output.
2. Add persistent storage such as DynamoDB.
3. Add retry, timeout and rate-limiting policies.
4. Add integration tests for external provider failures.
5. Add monitoring, logging and alerting.
6. Add authentication and authorization if required by the product.