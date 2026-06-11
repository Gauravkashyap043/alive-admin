# AliveAI Admin

Admin console for the AliveAI backend. It uses the same Vite, React, TypeScript,
Tailwind, React Query, Axios, and React Router setup as `aliveai-doctor`.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

The default API base URL already points to the deployed AliveAI backend.

## Implemented API areas

- Admin password login and TOTP login verification
- Current admin account hydration
- TOTP setup, confirmation, and disable
- Admin user list, create, update, and revoke
- Doctor list, detail, document view, verification, deactivate, and delete
- Patient list, detail, update, delete, and document operations
