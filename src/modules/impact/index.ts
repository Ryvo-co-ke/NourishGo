import "server-only";
import { statsRepository, type ScopeFilter } from "@/infrastructure/persistence/drizzle/repositories/system.repository";
import { calculateImpact } from "@/domain/impact/impact-calculator";

async function summary(filter: ScopeFilter = {}) {
  const totals = await statsRepository.collectedTotals(filter);
  return {
    ...calculateImpact({ itemsRescued: totals.items, originalValueCents: totals.originalValueCents, paidCents: totals.paidCents }),
    orders: totals.orders,
    revenueCents: totals.paidCents,
  };
}

export const impactService = {
  /** Revenue trend + impact for one store (vendor overview). */
  async salesOverview(vendorId: string) {
    const [impact, revenueByDay, revenueCents] = await Promise.all([
      summary({ vendorId }),
      statsRepository.revenueByDay(14, { vendorId }),
      statsRepository.successfulRevenue({ vendorId }),
    ]);
    return { impact, revenueByDay, revenueCents };
  },
  platform: () => summary(),
  forConsumer: (consumerId: string) => summary({ consumerId }),
  forVendor: (vendorId: string) => summary({ vendorId }),
};
