# Project architecture

Maab is a React and TypeScript application built with Vite. Add files and directories when a feature needs them.

## Layers and dependencies

- `src/main.tsx` mounts React, enables Strict Mode, and loads the stylesheet.
- `src/app/` composes the application. Add routing and provider modules here when multiple routes or application-wide providers are needed. App modules may use pages, features, and shared modules.
- `src/pages/` contains screen-level components that own page landmarks and compose feature UI. Pages may use features and shared modules.
- `src/features/<feature-name>/` contains feature UI, stateful logic, constants, and types. Keep feature internals private and expose the entry points that pages or the app need through the feature's `index.ts`. If a feature needs HTTP access, keep requests and API contracts separate from its presentation components. Features may use shared modules. Compose independent features at the page or app level.
- `src/shared/` contains code with a clear cross-feature use, such as common UI. Shared modules may depend on other shared modules and third-party packages.
- `src/styles/` contains the global stylesheet and existing screen styles.

Use the `@/` alias for imports across layers and relative imports within a feature. Import feature internals directly from within the same feature. Keep the dependency graph acyclic.

## Components and state

- Use named exports, PascalCase component names and filenames, camelCase functions and values, and kebab-case feature directories. Prefix custom hooks with `use`.
- Give each component a clear responsibility. Use props and composition for repeated UI and retain domain-specific markup within the feature.
- Keep state near its consumers. Use native form controls and browser validation for simple forms. Extract a hook when stateful logic is complex or reused.
- Model form data and API contracts with explicit types. Consider React Hook Form and Zod when form complexity warrants them, and TanStack Query when real server data needs caching. Add dependencies only for a demonstrated need.

## TypeScript and styling

- Keep strict TypeScript enabled. Avoid `any` and use type-only imports for types. Narrow unknown values before use.
- Preserve Persian copy, document RTL direction, semantic HTML, labels, keyboard behavior, and native validation. Use CSS logical properties for direction-sensitive styling and check the layout at narrow widths.
- Preserve existing class names, visual styling, and responsive breakpoints during structural changes.

## Validation

- Run `npm.cmd run lint` and `npm.cmd run build` on Windows. The build runs TypeScript project checks and the Vite production build. Run `npm.cmd exec -- tsc -b` for a standalone type check.
- Run the repository's test scripts when available. For changes to the project introduction screen, verify RTL layout, the responsive weather columns, the default weather, and that required fields and the minimum wind speed block invalid submissions. Verify that valid submissions navigate to the activities page with the entered values.
