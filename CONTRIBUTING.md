# Contributing

OpenBody is a private beta and an open-source project. Small, focused changes
are easiest to review.

## Development

```bash
cp .env.example .env.local   # fill in Clerk, Convex and token values
npx convex dev --once
pnpm dev
pnpm exec tsc --noEmit
```

## Pull requests

- Keep the change scoped and explain the user-facing reason.
- Do not commit real tokens, `.env.local`, exported health data, or a user’s
  Convex deployment name.
- Run `pnpm exec tsc --noEmit` before opening the PR.
- For UI changes, include a mobile screenshot or a short note about what you
  checked at 390 px and desktop.

## Health and safety

OpenBody is a wellness tool, not a medical device. Do not add copy that
diagnoses, treats, or promises a medical outcome. Do not present demo data as a
real user’s data.
