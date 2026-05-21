# Aerobook Admin Owner Panel

Admin and owner dashboard for Aerobook, built with React Router, Vite, TypeScript, and Tailwind CSS.

## Requirements

- Node.js 20+
- npm 10+

## Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The app runs at `http://localhost:5173` by default.

## Environment

Create a local `.env` file from `.env.example`:

```env
VITE_SUPABASE_URL=https://bncnqdpiefocyzqurlsj.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

Only use the Supabase anon key in this browser app. Do not put a service role key in `.env`.

## Quality Checks

Run all project checks:

```bash
npm run check
```

Useful individual commands:

```bash
npm run typecheck
npm run lint
npm run format
npm run build
```

## Production

Create a production build:

```bash
npm run build
```

Run the built app:

```bash
npm run start
```

The production server serves the SPA from `build/client` and uses `PORT` when provided.

## Docker

Build and run the container:

```bash
docker build -t aerobook-admin-owner-panel .
docker run -p 3000:3000 aerobook-admin-owner-panel
```
