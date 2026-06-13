# SchoolGov

SchoolGov is a production-ready Next.js 15 application that simulates the Korean legislative process inside a school. Students create petitions, student council members convert supported petitions into proposals, teachers review them, principals decide, and the administration manages implementation and feedback.

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style components
- Prisma ORM
- PostgreSQL
- NextAuth credentials authentication
- Railway deployment support

## Local Setup

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## Demo Accounts

All seeded accounts use `password123`.

| Role | Email |
| --- | --- |
| Student | `student@schoolgov.local` |
| Student Council | `council@schoolgov.local` |
| Teacher | `teacher@schoolgov.local` |
| Principal | `principal@schoolgov.local` |
| Administration Office | `admin@schoolgov.local` |

## RBAC Workflow

- `STUDENT`: create petitions, support petitions, comment, view status timeline.
- `COUNCIL`: convert supported petitions from `SUPPORTING` to `PROPOSED`.
- `TEACHER`: move `PROPOSED` to `COMMITTEE_REVIEW`, then `COMMITTEE_REVIEW` to `ASSEMBLY_PENDING`, and add safety or regulation reviews.
- `PRINCIPAL`: approve, reject, request reconsideration, and move approved proposals to implementation.
- `ADMIN`: move `IMPLEMENTING` to `COMPLETED`, then `COMPLETED` to `FEEDBACK`.

## Environment Variables

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/schoolgov?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
PETITION_SUPPORT_THRESHOLD="10"
OPPOSITION_THRESHOLD="5"
```

## Railway Deployment

1. Create a Railway PostgreSQL database.
2. Set `DATABASE_URL`, `NEXTAUTH_URL`, and `NEXTAUTH_SECRET` in Railway variables.
3. Deploy from the repository. `railway.json` uses the included Dockerfile.
4. The container runs `prisma migrate deploy` before `next start`.

## Useful Commands

```bash
npm run dev
npm run build
npm run db:migrate
npm run db:deploy
npm run db:seed
```
