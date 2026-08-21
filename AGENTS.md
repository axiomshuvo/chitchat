<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project Instructions

## Follow the workplan

The work is planned in [WORKPLAN.md](./WORKPLAN.md). Read it before working. Do the
parts in order. One part is finished and checked before the next part is started.

## Check package versions first

Before starting any work, check the installed package versions and the package
manager state. Run these first:

```bash
node -v
npm -v
npm ls next react react-dom socket.io-client --depth=0
```

Then check the Tailwind packages directly, because `npm ls` may hide dev
dependencies when `NODE_ENV=production` is set:

```bash
node -p "require('tailwindcss/package.json').version"
node -p "require('@tailwindcss/postcss/package.json').version"
```

If a package is missing or the version looks wrong, install or fix it before writing
code. Note that this environment may have `NODE_ENV=production` set, which makes npm
skip dev dependencies. Use `npm install --include=dev` when dev dependencies are
needed.

If a version changes or a new dependency is added, update this file or
[WORKPLAN.md](./WORKPLAN.md) where the change is relevant.
