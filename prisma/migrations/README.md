# Migrations

The initial SQL migration could not be generated at scaffold time because
npm dependencies (including the Prisma CLI) were still installing.

Once `npm install` finishes, generate it with either of:

```bash
# Preferred — proper Prisma migration history:
npx prisma migrate dev --name init

# Or SQL-only, if you manage migrations outside Prisma:
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/000_init.sql
```

For a quick non-interactive setup against Supabase you can also use
`npm run prisma:push` (prisma db push) and then `npm run db:seed`.
