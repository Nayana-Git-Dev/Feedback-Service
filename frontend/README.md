
# Feedback Intake Service – Frontend

A minimal feedback dashboard built with React, TypeScript, Vite and Material UI.

The dashboard allows users to submit freeform feedback and view structured feedback records returned by the backend API.

## Technology Stack

- React
- TypeScript
- Vite
- Material UI (MUI)
- Fetch API

## Features

- Submit feedback using a text input.
- View all submitted feedback records.
- Display extracted category, sentiment and severity.
- Display suggested actions and feedback summaries.
- View feedback submission timestamps and IDs.
- View feedback counts grouped by category.
- Refresh the feedback list.
- Display API and validation errors.

## Prerequisites

- Node.js 22 or later
- npm
- Feedback Intake Service backend running locally

## Project Setup

From the frontend directory:

```bash
npm install
```

## Run the Application

Start the development server:

```bash
npm run dev
```

Open the URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Backend Integration

The frontend communicates with the NestJS backend using the Fetch API.

The backend API base URL is currently configured in `src/App.tsx`:

```typescript
const API = 'http://localhost:3000/api';
```

The frontend uses these endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/feedback` | Submit feedback |
| GET | `/api/feedback` | Retrieve feedback records |

The backend must be running on port 3000 for the dashboard to function.

## Build

Create a production build:

```bash
npm run build
```

The generated files are placed in the `dist/` directory.

## Development

Start Vite in development mode:

```bash
npm run dev
```

The application uses Material UI components for the dashboard interface.

## Notes

- The dashboard uses in-memory data managed by the backend.
- Feedback records are lost when the backend restarts.
- The frontend does not implement authentication, as it is outside the scope of this exercise.
