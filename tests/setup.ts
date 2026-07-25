import { config } from "dotenv";
import path from "node:path";

config({ path: path.resolve(__dirname, "..", ".env.test") });

if (!process.env.DATABASE_URL?.includes("protonest_kits_test")) {
  throw new Error(
    "Refusing to run tests: DATABASE_URL does not point at the protonest_kits_test database."
  );
}
