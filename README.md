# ClassIris — Photo-Based Classroom Attendance

ClassIris marks classroom attendance from photos of the class. A teacher enrols each student with a few photos, takes photos during a session, and ClassIris recognises the faces and marks who is present.

> **Status:** early build. The app shell, sign-in, database schema and dashboard are in place; recognition and session capture are in progress.

## What's built so far

- **Dashboard:** last attendance, share of the class present each session, students below 75% attendance (exam eligibility), enrolment photo coverage and recent sessions
- **Sign-in:** magic-link login with an admin gate
- **Database:** Supabase schema with row-level security and private storage buckets for photos
- **Research page:** how ClassIris recognises a class, related systems and known limits (a photo shows who was present at that moment, not for the whole lecture)

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · Supabase (Auth, Database, Storage) · @vladmandic/face-api

## Run locally

```bash
git clone https://github.com/bipinjr/ClassIris.git
cd ClassIris
npm install
npm run dev
```

The app needs a Supabase project; set its URL and publishable key in `.env`.
