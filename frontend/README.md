# Oga.com

A VTU (Virtual Top-Up) fintech platform built with React + TypeScript.

## Features

- Signup and login
- Email verification with OTP
- PIN creation
- Password reset
- Responsive mobile & desktop UI

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router

## Getting Started

```bash
npm install
npm run dev
```

## Session configuration

Set `VITE_API_URL` to the backend API URL for each frontend environment. On the
backend, set `FRONTEND_ORIGINS` to the exact frontend origin or a comma-separated
list of exact origins (for example, `https://app.example.com`). Production
origins must use HTTPS. The refresh cookie is `HttpOnly`, `Secure`, and
`SameSite=None` in production so credentialed requests can restore sessions
when the frontend and API are on separate origins.

## Status

Auth UI pages complete. Backend integration coming soon.
EOF
