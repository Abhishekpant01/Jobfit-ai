# Jobfit ai

## Run locally

```bash
npm install
npm run dev
```

## Gemini resume analysis

Add your Gemini API key to `.env.local` or `.env` in the project root:

```env
GEMINI_API_KEY=your_api_key
```

Analysis uses Gemini by default. PDF resumes are uploaded to the server and sent to Gemini with the job description; DOCX and TXT resumes are extracted as text before analysis. The app uses `gemini-3.6-flash` by default; set `GEMINI_MODEL` to override it. Results show an ATS score, a side-by-side PDF preview, and an AI response covering role fit, matching skills, gaps, ATS/readability blockers, and writing suggestions. When the resume-to-job match is at least 50%, the same analysis also generates at least 20 personalized expected interview questions; lower matches get feedback explaining the mismatch without questions. The app provides feedback only and does not change the resume.

## MongoDB analysis history

Set `MONGODB_URI` in `.env.local` or `.env` using the connection string format shown in `.env.example`. `MONGODB_DB` is optional and defaults to `career_board`. Signed-in users' ATS scores, feedback, and expected questions are saved in MongoDB history; raw resumes and job descriptions are not stored. Without a MongoDB URI, analysis still works but is not saved.

To test without sending Gemini requests, set `GEMINI_MOCK_MODE=true` in `.env.local`; demo mode is only available in development. On a browser's first visit, the welcome voice plays after the first click or key press because browsers block automatic audio until user interaction.

## Google sign-in

Set these Supabase project values in `.env.local` or `.env`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

In Supabase, enable Google under **Authentication → Providers → Google** and add the OAuth client ID and secret from Google Cloud. Add your local and deployed app origins to Supabase's **Authentication → URL Configuration → Redirect URLs** (for example, `http://localhost:3000/**` and `https://your-domain.example/**`). Also configure the Supabase callback URL shown on the Google provider settings page in Google Cloud.

Guests can view the app, but using a workspace feature opens the Google sign-in prompt. Resume analysis also verifies the Supabase session on the server.
"# Jobfit-ai" 
