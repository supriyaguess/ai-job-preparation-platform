# AI Job Preparation Platform — Frontend

React and Vite frontend for authentication, AI interview preparation reports,
recent report history, and ATS resume PDF downloads.

## Run locally

```bash
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and calls the backend at
`http://localhost:3000`. Start the backend separately; authenticated requests
use the JWT cookie.

## Main flows

- Register or log in, then create a report with a job description and either a
  PDF resume or a self-description.
- Reopen saved reports from **Recent Reports**.
- Load a report directly at `/interview/:interviewId`.
- Download the generated ATS resume PDF from the report page.
