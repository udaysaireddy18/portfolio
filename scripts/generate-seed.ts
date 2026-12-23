/** Writes supabase/seed/seed.sql from src/config/content.ts, so the site and the seed cannot disagree. */
import { writeFileSync } from "node:fs";
import { seedSql } from "../src/lib/database/seed";
writeFileSync("supabase/seed/seed.sql", seedSql()); console.log("Wrote supabase/seed/seed.sql");
