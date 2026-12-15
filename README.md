# Maab Website

A React and TypeScript website built with Vite. The project introduction page collects a project location and weather details.

Set `VITE_PROJECT_ID` in `.env.local` to the ID of the project shown on the introduction screen.
Run the Maab API on port 5157 for local development. Vite forwards `/api` requests there.

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite. Run `npm.cmd run build` to type-check the
project and generate production files in `dist/`.

## Deploy with Nginx

1. Run `npm.cmd run build` and copy the contents of `dist/` into `/var/www/maab/` so the server has `/var/www/maab/index.html`.
2. Copy [deploy/nginx/maab.conf](deploy/nginx/maab.conf) to `/etc/nginx/snippets/maab.conf` and add `include /etc/nginx/snippets/maab.conf;` inside the site's HTTPS `server` block. Keep the site's access controls in effect for `/api/`. If the block already defines `root`, `index`, `location /`, or `location /api/`, merge those directives with the snippet.
3. Run `sudo nginx -t && sudo nginx -s reload` on the server.

The browser uses `/api` on the website's own origin. The snippet assumes Nginx runs on the same host as the Maab Docker Compose stack, which publishes the API at `127.0.0.1:8080`. Adjust `proxy_pass` if your API listens elsewhere, keeping the upstream URL without a trailing slash so Nginx forwards the `/api/` prefix.

See [AGENTS.md](AGENTS.md) for the architecture and development conventions.
