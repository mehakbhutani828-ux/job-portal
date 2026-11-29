# Backend setup

1. The backend loads the existing `.env` file in this directory. Ensure it contains
   `MONGO_URI` and `JWT_SECRET`.
2. Install dependencies with `npm install`, then start the API with `npm run dev`.

Registration creates the account directly. Run `npm test` for authentication tests.

Job seekers can submit or replace resumes as PDF files up to 5 MB. Files are stored
in `uploads/resumes` and are served through authenticated application routes; an
employer can view a resume only when they own the related job. Use persistent
private storage for this directory when deploying the backend.