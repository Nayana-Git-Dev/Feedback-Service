# Feedback Intake Service

A small full-stack application that accepts freeform user feedback, extracts structured information, validates it against a Zod contract, and displays the resulting records through a dashboard.

The project demonstrates a spec-driven approach across planning, implementation, testing, and hardening.

## Technology Stack

**Backend**
- Node.js
- NestJS
- TypeScript
- Zod
- Vitest

**Frontend**
- React
- TypeScript
- Vite
- Material UI

**Infrastructure**
- AWS CDK
- Amazon ECS Fargate
- Application Load Balancer
- Amazon CloudWatch Logs

## Project Structure

```text
Feedback-Intake-Service/
├── backend/
│   ├── src/
│   ├── test/
│   └── README.md
├── frontend/
│   ├── src/
│   └── README.md
├── infra/
│   ├── bin/
│   ├── lib/
│   └── test/
├── PLAN.md
├── README.md
├── HARDENING.md
└── DECISIONS.md
```

## Application Features

- Submit freeform feedback.
- Extract category, sentiment, severity, summary, and suggested action.
- Validate incoming requests and extracted information using Zod.
- Generate application-owned record IDs and submission timestamps.
- Assign an initial feedback status.
- Retrieve all feedback records.
- Retrieve an individual record by ID.
- Display feedback records and category counts on the dashboard.

## Architecture

The application has three main components:

1. **React dashboard:** Accepts user feedback and displays structured records.
2. **NestJS API:** Validates requests, coordinates extraction, validates results, and manages feedback records.
3. **AWS infrastructure:** Describes the proposed cloud infrastructure using AWS CDK.

Feedback records are currently stored in an in-memory collection.

## Run Locally

### Prerequisites

- Node.js 22 or later
- npm

### 1. Start the backend

```bash
cd backend
npm install
npm run start:dev
```

Backend URL: `http://localhost:3000`

### 2. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

The frontend communicates with the backend API at `http://localhost:3000/api`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/feedback` | Submit feedback |
| GET | `/api/feedback` | List feedback records |
| GET | `/api/feedback/:id` | Retrieve feedback by ID |

### Example submission

```json
{
  "text": "The application crashes when I try to submit a payment."
}
```

## Testing

Run backend acceptance tests:

```bash
cd backend
npm test
```

Build the backend:

```bash
npm run build
```

Build the frontend:

```bash
cd frontend
npm install
npm run build
```

## Infrastructure

AWS infrastructure is defined using AWS CDK in the `infra/` directory.

The current CDK stack describes an Amazon VPC, ECS Fargate service, Application Load Balancer, IAM roles, and CloudWatch Logs.

To build and synthesize the infrastructure template:

```bash
cd infra
npm install
npm run build
npx cdk synth
```

No AWS deployment is required for this exercise.

## Current Limitations

- Feedback extraction currently uses a rule-based implementation rather than an external AI model.
- Feedback records are stored in memory and are lost when the backend restarts.
- The application does not implement authentication or authorisation.
- The ECS task currently uses the default Node image command; the actual backend container configuration is not yet deployment-ready.

These limitations are intentional or outstanding within the scope of this exercise and are documented for further improvement.

## Supporting Documentation

- `PLAN.md` – Scope, risks, and acceptance criteria.
- `HARDENING.md` – Resilience measures and future production considerations.
- `DECISIONS.md` – Technical decisions, trade-offs, and known limitations.