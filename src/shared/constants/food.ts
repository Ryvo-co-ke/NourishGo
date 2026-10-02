/**
 * Food catalogue vocabulary. Kept free of path aliases because the
 * Drizzle schema (loaded by drizzle-kit) imports these tuples directly.
 */
export const FOOD_CATEGORIES = [
  "prepared_meal",
  "baked_good",
  "fresh_fruit",
  "raw_vegetable",
  "grain_staple",
  "legume",
  "protein_source",
  "dairy",
  "beverage",
  "mixed_ingredient",
  "commodity",
] as const;
export type FoodCategory = (typeof FOOD_CATEGORIES)[number];

export const FOOD_CATEGORY_META: Record<FoodCategory, { label: string; emoji: string }> = {
  prepared_meal: { label: "Prepared meals", emoji: "🍛" },
  baked_good: { label: "Bakery", emoji: "🥐" },
  fresh_fruit: { label: "Fresh fruit", emoji: "🥭" },
  raw_vegetable: { label: "Vegetables", emoji: "🥬" },
  grain_staple: { label: "Grains & staples", emoji: "🌾" },
  legume: { label: "Beans & legumes", emoji: "🫘" },
  protein_source: { label: "Protein", emoji: "🍗" },
  dairy: { label: "Dairy", emoji: "🥛" },
  beverage: { label: "Drinks", emoji: "🧃" },
  mixed_ingredient: { label: "Mixed bags", emoji: "🛍️" },
  commodity: { label: "Pantry", emoji: "🥫" },
};

export const BUSINESS_TYPES = [
  "restaurant",
  "bakery",
  "supermarket",
  "hotel",
  "cafe",
  "farmer",
  "processor",
] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const BUSINESS_TYPE_LABEL: Record<BusinessType, string> = {
  restaurant: "Restaurant",
  bakery: "Bakery",
  supermarket: "Supermarket",
  hotel: "Hotel",
  cafe: "Café",
  farmer: "Farmer",
  processor: "Food processor",
};

export const DIETARY_TAGS = ["vegetarian", "vegan", "halal", "gluten_free", "dairy_free"] as const;

/** Rough weight per rescued item, used for impact estimates. */
export const AVERAGE_ITEM_WEIGHT_KG = 0.6;
/** kg CO₂e avoided per kg of food not wasted (FAO average). */
export const CO2_PER_KG_FOOD = 2.5;
