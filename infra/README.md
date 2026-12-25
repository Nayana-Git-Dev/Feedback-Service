# Feedback Intake Service – Infrastructure

AWS infrastructure for the Feedback Intake Service, defined using AWS CDK with TypeScript.

## Technology Stack

- AWS CDK
- TypeScript
- AWS Lambda (Node.js 22)
- Amazon API Gateway
- Amazon CloudWatch

## Infrastructure Components

### AWS Lambda
- Runs the NestJS backend.
- Uses Node.js 22 runtime.
- Configured with 512 MB memory and a 15-second timeout.
- Backend code is bundled during deployment.

### Amazon API Gateway
- Exposes the feedback service through a REST API.
- Integrates with the Lambda function.
- Supports the following endpoints:
  - `POST /api/feedback` – Submit feedback.
  - `GET /api/feedback` – Retrieve feedback records.
  - `GET /api/feedback/{id}` – Retrieve a feedback record by ID.
- Configured with CORS support.
- Uses the `prod` deployment stage.

### Amazon CloudWatch
- Uses a dedicated Lambda log group.
- Log retention is configured for one week.

## Project Setup

From the `infra` directory:

```bash
npm install
```

## Useful Commands

| Command | Description |
|---|---|
| `npm run build` | Compile TypeScript |
| `npm run watch` | Watch for TypeScript changes |
| `npm run test` | Run infrastructure unit tests |
| `npx cdk synth` | Generate the CloudFormation template |
| `npx cdk diff` | Compare local and deployed infrastructure |
| `npx cdk deploy` | Deploy the stack to AWS |

## Validation Status

- CDK stack synthesized successfully.
- Infrastructure unit tests executed locally.
- Stack has not been deployed to AWS.

## Notes

- AWS credentials and account configuration are required for deployment.
- AWS deployment may incur charges.
- The backend currently uses in-memory storage. Feedback records are not persisted across backend restarts or separate Lambda execution environments.