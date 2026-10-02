/** Loads .env then .env.local (local overrides win), matching Next.js behaviour. */
import { config } from "dotenv";

config({ path: ".env" });
config({ path: ".env.local", override: true });
