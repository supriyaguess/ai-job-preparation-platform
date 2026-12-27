# AI Job Preparation Platform 🚀

A full-stack Gen AI application that helps candidates prepare for technical interviews through AI-powered resume analysis, job description matching, skill gap detection, and personalized interview questions.

## Tech Stack

- **Frontend:** React.js, Vite
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JWT, Cookies
- **AI:** Google Gemini API
- **Other Tools:** Axios, Zod, Multer, Puppeteer

## Key Features

- Secure user authentication with JWT.
- Resume upload and skill extraction.
- AI-powered job description analysis.
- Skill gap detection.
- Personalized interview question generation.
- ATS-friendly resume generation and PDF export.

## Project Status

🚧 Currently under development.

## Run locally

```bash
npm install
npm start
```

Configure `MONGO_URI`, `JWT_SECRET`, and `GOOGLE_GENAI_API_KEY` in `Backend/.env`
before starting the server. It listens on port `3000`.

## Interview API

Interview report routes require the authenticated JWT cookie.

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/interview` | Generate and save a report; send `jobDescription` plus either `resume` (PDF) or `selfDescription` as multipart form data. |
| `GET` | `/api/interview` | List the signed-in user's reports, newest first. |
| `GET` | `/api/interview/:interviewId` | Fetch one report owned by the signed-in user. |
| `GET` | `/api/interview/:interviewId/resume` | Generate and download a job-tailored ATS resume PDF for that report. |

Generated reports include an AI-created, role-specific title. PDF output is
rendered with Puppeteer.

## Author

**Supriya Kumari**

[GitHub](https://github.com/supriyaguess) | [LinkedIn](https://www.linkedin.com/in/supriya-kumari-5a3018257/)
