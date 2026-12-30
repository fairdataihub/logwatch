import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Not using env() here: it throws when the variable is missing, and
    // `prisma generate` has to work without a database (e.g. Docker builds).
    url: process.env.DATABASE_URL ?? "",
  },
});
