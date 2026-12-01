# Maab Website

A blank React and TypeScript website built with Vite.

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite. Run `npm.cmd run build` to type-check the
project and generate production files in `dist/`.

- `src/main.tsx` mounts React and loads global CSS.
- `src/App.tsx` is the root component. Start building the first screen here.
- `src/index.css` contains global styles.

As the app grows, group code for each feature under `src/features/` and put
components used across features in `src/components/`.
