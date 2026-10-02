import { AVERAGE_ITEM_WEIGHT_KG, CO2_PER_KG_FOOD } from "../../shared/constants/food";

export interface ImpactInput {
  itemsRescued: number;
  originalValueCents: number;
  paidCents: number;
}

export interface ImpactSummary {
  itemsRescued: number;
  foodSavedKg: number;
  co2AvoidedKg: number;
  moneySavedCents: number;
}

export function calculateImpact(input: ImpactInput): ImpactSummary {
  const foodSavedKg = input.itemsRescued * AVERAGE_ITEM_WEIGHT_KG;
  return {
    itemsRescued: input.itemsRescued,
    foodSavedKg,
    co2AvoidedKg: foodSavedKg * CO2_PER_KG_FOOD,
    moneySavedCents: Math.max(0, input.originalValueCents - input.paidCents),
  };
}
