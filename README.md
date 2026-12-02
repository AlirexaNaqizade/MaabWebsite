# Maab Website

A React and TypeScript website built with Vite. The project introduction page collects a project location and weather details.

Set `VITE_PROJECT_ID` in `.env.local` to the ID of the project shown on the introduction screen.
Run the Maab API on port 5157 for local development. Vite forwards `/api` requests there.
In production, route `/api` on the website's origin to the Maab API.

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite. Run `npm.cmd run build` to type-check the
project and generate production files in `dist/`.

See [AGENTS.md](AGENTS.md) for the architecture and development conventions.
