# Deployment

The app is split into a Vite frontend (`client/`) and an Express API (the
repository root). Deploy them as separate services.

## 1. Prepare MongoDB

Create a MongoDB Atlas database and allow connections from Render. For initial
setup, Atlas may allow all IP addresses; restrict this where possible. Keep the
database URI private.

After setting `MONGODB_URI` in a local root `.env`, seed a new, dedicated
database once:

```powershell
npm run seed
```

The seed script clears and recreates its health-system, exercise, and food
collections. Do not run it against a database containing data you need to keep.

## 2. Deploy the API to Render

Create a Render Web Service from the repository. The included `render.yaml`
configures the root service to use `npm ci`, `npm start`, and `/api/health` as
the health check.

Set these Render environment variables:

- `MONGODB_URI`: your Atlas connection string
- `JWT_SECRET`: a long, unique random value; never commit it
- `CORS_ORIGINS`: the exact Vercel site origin, e.g.
  `https://your-project.vercel.app` (comma-separate additional origins)
- `NODE_ENV`: `production` (set by the included blueprint)

Optional AI keys (`OLLAMA_API_KEY` or `GEMINI_API_KEY`) can be added if desired;
the API uses its deterministic explanation fallback without them.

## 3. Deploy the frontend to Vercel

Import the same GitHub repository into Vercel and set **Root Directory** to
`client`. Use:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable `VITE_API_URL`: the Render service origin, e.g.
  `https://your-api.onrender.com` (do not append `/api`)

Redeploy after setting or changing environment variables. The Vercel rewrite
supports frontend routes; API calls use `VITE_API_URL` to reach Render.

## 4. Local checks

Copy `.env.example` to `.env` and `client/.env.example` to `client/.env`, then
fill in the backend values. Run the backend and frontend in separate terminals:

```powershell
npm start
```

```powershell
cd client
npm run dev
```

Before pushing, run `npm test` from the repository root and `npm run build`
from `client`.

The root `.gitignore` excludes environment files and build/dependency output.
If any real API key or database credential was previously committed, revoke or
rotate it; removing it from the latest source does not remove it from Git
history.
