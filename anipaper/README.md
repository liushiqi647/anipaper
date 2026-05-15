# Anipaper

## Setup

1. Copy `.env.example` to `.env`.
2. Fill SMTP settings and `ADMIN_EMAILS`.
3. Start PostgreSQL with `docker compose up -d`.
4. Run `npm install`.
5. Run `npm run db:migrate`.
6. Run `npm run db:seed`.
7. Run `npm run dev`.

## Verification

- `npm run typecheck`
- `npm test`
- `npm run build`
- `npm run test:e2e`
