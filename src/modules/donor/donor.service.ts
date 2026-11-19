import "server-only";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { donorApplications } from "@/db/schema";
import type { DonorApplicationInput } from "./contracts";

export const donorService = {
  async apply(input: DonorApplicationInput) {
    const [application] = await db.insert(donorApplications).values(input).returning({ id: donorApplications.id });
    return application;
  },

  list: () => db.select().from(donorApplications).orderBy(desc(donorApplications.createdAt)),
};
