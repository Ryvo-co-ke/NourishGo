import type { AdminRole } from "../../../shared/constants/permissions";
import type { BusinessType, FoodCategory } from "../../../shared/constants/food";

/**
 * Demo dataset. Only loaded when SEED_ENABLED=true.
 * Images are plain URLs – exactly what Cloudinary uploads produce in production.
 */
const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=900&q=80&auto=format&fit=crop`;

export const IMG = {
  salad: img("1512621776951-a57141f2eefd"),
  bread: img("1509440159596-0249088772ff"),
  groceries: img("1542838132-92c53300491e"),
  spread: img("1498837167922-ddd27525d352"),
  plated: img("1504674900247-0877df9cc836"),
  bowl: img("1546069901-ba9599a7e63c"),
  pizza: img("1565299624946-b28f40a0ae38"),
  pancakes: img("1567620905732-2d1ec7ab7445"),
  greens: img("1540189549336-e6e99c3679fe"),
  skewers: img("1555939594-58d7cb561ad1"),
  burger: img("1568901346375-23c9450c58cd"),
  eggs: img("1482049016688-2d3e1b311543"),
  pastries: img("1555507036-ab1f4038808a"),
  fruit: img("1610832958506-aa56368176cf"),
  market: img("1488459716781-31db52582fe9"),
  veg: img("1540420773420-3366772f4999"),
  milk: img("1563636619-e9143da7973b"),
  juice: img("1600271886742-f049cd451bba"),
  rice: img("1586201375761-83865001e31c"),
  curry: img("1585937421612-70a008356fbe"),
  pasta: img("1473093295043-cdd812d0e601"),
  burgerFries: img("1551782450-a2132b4ba21d"),
  pizza2: img("1513104890138-7c749659a591"),
  toast: img("1484723091739-30a097e8f929"),
  prep: img("1490645935967-10de6ba17061"),
} as const;

export const SEED_PASSWORDS = {
  admin: "Admin@12345",
  vendor: "Vendor@12345",
  consumer: "Consumer@123",
} as const;

export const SEED_ADMINS: { name: string; email: string; adminRole: AdminRole }[] = [
  { name: "Wanjiru Kamau", email: "ops@nourishgo.co.ke", adminRole: "operations_admin" },
  { name: "Brian Otieno", email: "finance@nourishgo.co.ke", adminRole: "finance_admin" },
  { name: "Amina Hassan", email: "moderator@nourishgo.co.ke", adminRole: "content_moderator" },
];

export const SEED_CONSUMERS = [
  { name: "Grace Njeri", email: "grace@example.com", phone: "254711000001" },
  { name: "Kevin Mwangi", email: "kevin@example.com", phone: "254711000002" },
  { name: "Faith Achieng", email: "faith@example.com", phone: "254711000003" },
  { name: "Daniel Kiprop", email: "daniel@example.com", phone: "254711000004" },
  { name: "Mercy Wambui", email: "mercy@example.com", phone: "254711000005" },
  { name: "Samuel Mutua", email: "samuel@example.com", phone: "254711000006" },
  { name: "Lucy Chebet", email: "lucy@example.com", phone: "254711000007" },
  { name: "Joseph Ochieng", email: "joseph@example.com", phone: "254711000008" },
  { name: "Esther Nduta", email: "esther@example.com", phone: "254711000009" },
  { name: "Collins Kibet", email: "collins@example.com", phone: "254711000010" },
];

export interface SeedListing {
  title: string;
  category: FoodCategory;
  original: number; // KES
  rescue: number; // KES
  qty: number;
  images: string[];
  description: string;
  dietary?: string[];
  allergens?: string[];
}

export interface SeedVendor {
  owner: string;
  email: string;
  businessName: string;
  businessType: BusinessType;
  neighborhood: string;
  address: string;
  city: string;
  description: string;
  cover: string;
  rating: number;
  status: "approved" | "pending" | "rejected" | "suspended";
  verified?: boolean;
  statusReason?: string;
  listings: SeedListing[];
}

export const SEED_VENDORS: SeedVendor[] = [
  {
    owner: "Mama Oliech Kitchen", email: "mamaoliech@vendors.co.ke", businessName: "Mama Oliech Kitchen", businessType: "restaurant",
    neighborhood: "Kilimani", address: "Marcus Garvey Rd", city: "Nairobi", rating: 4.8, status: "approved", verified: true, cover: IMG.curry,
    description: "Legendary Kenyan home cooking. Our end-of-day pots go to NourishGo instead of the bin.",
    listings: [
      { title: "Fish & ugali dinner box", category: "prepared_meal", original: 850, rescue: 380, qty: 6, images: [IMG.plated, IMG.spread], description: "Fried tilapia, ugali and sukuma wiki. Packed fresh at closing.", allergens: ["fish"] },
      { title: "Pilau & kachumbari pot share", category: "prepared_meal", original: 600, rescue: 250, qty: 8, images: [IMG.rice, IMG.curry], description: "Fragrant beef pilau with kachumbari. Serves one generously.", dietary: ["halal"] },
      { title: "Githeri family tub", category: "legume", original: 500, rescue: 200, qty: 5, images: [IMG.bowl], description: "Slow-cooked maize and beans with potatoes. Enough for three.", dietary: ["vegan", "vegetarian"] },
    ],
  },
  {
    owner: "Njoki Baraka", email: "artcaffe@vendors.co.ke", businessName: "Karen Crust Bakery", businessType: "bakery",
    neighborhood: "Karen", address: "Karen Crossroads Mall", city: "Nairobi", rating: 4.7, status: "approved", verified: true, cover: IMG.pastries,
    description: "Sourdough, croissants and cakes baked every morning. Whatever is left at 6pm is yours at a fraction.",
    listings: [
      { title: "Surprise pastry bag", category: "baked_good", original: 1200, rescue: 400, qty: 10, images: [IMG.pastries, IMG.bread], description: "A mix of croissants, danishes and muffins from today's bake.", dietary: ["vegetarian"], allergens: ["gluten", "dairy", "eggs"] },
      { title: "Two sourdough loaves", category: "baked_good", original: 900, rescue: 350, qty: 6, images: [IMG.bread], description: "Country sourdough, baked this morning. Freezes beautifully.", dietary: ["vegan"], allergens: ["gluten"] },
      { title: "Breakfast toast kit", category: "baked_good", original: 700, rescue: 300, qty: 4, images: [IMG.toast, IMG.eggs], description: "Brioche loaf, butter and jam portions for a slow Sunday.", allergens: ["gluten", "dairy"] },
    ],
  },
  {
    owner: "Peter Maina", email: "freshmart@vendors.co.ke", businessName: "FreshMart Westlands", businessType: "supermarket",
    neighborhood: "Westlands", address: "Woodvale Grove", city: "Nairobi", rating: 4.5, status: "approved", verified: true, cover: IMG.groceries,
    description: "Neighbourhood supermarket rescuing short-dated produce, dairy and pantry staples daily.",
    listings: [
      { title: "Veggie rescue crate", category: "raw_vegetable", original: 1000, rescue: 350, qty: 12, images: [IMG.veg, IMG.market], description: "Tomatoes, sukuma, carrots, onions and peppers — perfectly good, slightly imperfect.", dietary: ["vegan"] },
      { title: "Fruit basket (5kg)", category: "fresh_fruit", original: 1100, rescue: 450, qty: 7, images: [IMG.fruit], description: "Mangoes, bananas, oranges and pawpaw at peak ripeness.", dietary: ["vegan"] },
      { title: "Dairy bundle – short date", category: "dairy", original: 750, rescue: 320, qty: 9, images: [IMG.milk], description: "Fresh milk, yoghurt and mala dated for tomorrow.", dietary: ["vegetarian"], allergens: ["dairy"] },
      { title: "Pantry mixed bag", category: "commodity", original: 1400, rescue: 600, qty: 5, images: [IMG.groceries], description: "Rice, pasta, cooking oil and tinned goods with dented packaging.", dietary: ["vegetarian"] },
    ],
  },
  {
    owner: "Hassan Ali", email: "swahilidish@vendors.co.ke", businessName: "Swahili Dish", businessType: "restaurant",
    neighborhood: "Nairobi CBD", address: "Moi Avenue", city: "Nairobi", rating: 4.6, status: "approved", cover: IMG.skewers,
    description: "Coastal flavours in the heart of the city — biryani, mishkaki and viazi karai.",
    listings: [
      { title: "Chicken biryani box", category: "prepared_meal", original: 750, rescue: 320, qty: 7, images: [IMG.curry, IMG.rice], description: "Mombasa-style biryani with kachumbari and a samosa.", dietary: ["halal"] },
      { title: "Mishkaki skewer platter", category: "protein_source", original: 1100, rescue: 450, qty: 4, images: [IMG.skewers], description: "Marinated beef skewers with chapati. Tonight's grill leftovers.", dietary: ["halal"], allergens: ["gluten"] },
    ],
  },
  {
    owner: "Anne Wairimu", email: "greenbowl@vendors.co.ke", businessName: "Green Bowl Café", businessType: "cafe",
    neighborhood: "Lavington", address: "James Gichuru Rd", city: "Nairobi", rating: 4.9, status: "approved", cover: IMG.salad,
    description: "Plant-forward bowls and cold-pressed juices made daily from local farms.",
    listings: [
      { title: "Buddha bowl duo", category: "prepared_meal", original: 1300, rescue: 520, qty: 6, images: [IMG.salad, IMG.bowl], description: "Two grain bowls with roasted veg, hummus and seeds.", dietary: ["vegan", "vegetarian"], allergens: ["sesame"] },
      { title: "Cold-pressed juice trio", category: "beverage", original: 900, rescue: 330, qty: 10, images: [IMG.juice], description: "Three 330ml juices pressed this morning — best within 48h.", dietary: ["vegan"] },
      { title: "Garden salad box", category: "raw_vegetable", original: 650, rescue: 260, qty: 5, images: [IMG.greens], description: "Crisp leaves, avocado, cucumber and house vinaigrette.", dietary: ["vegan", "gluten_free"] },
    ],
  },
  {
    owner: "Luca Moretti", email: "napoli@vendors.co.ke", businessName: "Napoli Wood Fire", businessType: "restaurant",
    neighborhood: "Kileleshwa", address: "Othaya Rd", city: "Nairobi", rating: 4.4, status: "approved", cover: IMG.pizza2,
    description: "Neapolitan pizza and fresh pasta. We rescue surplus dough and sauces every evening.",
    listings: [
      { title: "Margherita pizza (whole)", category: "prepared_meal", original: 1200, rescue: 450, qty: 5, images: [IMG.pizza, IMG.pizza2], description: "12-inch wood-fired margherita made in the last hour of service.", dietary: ["vegetarian"], allergens: ["gluten", "dairy"] },
      { title: "Fresh pasta & sauce kit", category: "mixed_ingredient", original: 950, rescue: 380, qty: 6, images: [IMG.pasta], description: "500g fresh tagliatelle and a jar of pomodoro sauce.", dietary: ["vegetarian"], allergens: ["gluten", "eggs"] },
    ],
  },
  {
    owner: "Mary Wanjiku", email: "shambafresh@vendors.co.ke", businessName: "Shamba Fresh Farmers", businessType: "farmer",
    neighborhood: "Kiambu Road", address: "Ridgeways Farmers Market", city: "Kiambu", rating: 4.7, status: "approved", cover: IMG.market,
    description: "A cooperative of 40 smallholder farmers selling surplus harvests directly.",
    listings: [
      { title: "Farm harvest sack (8kg)", category: "raw_vegetable", original: 1500, rescue: 600, qty: 8, images: [IMG.market, IMG.veg], description: "Potatoes, cabbage, carrots and managu straight from the shamba.", dietary: ["vegan"] },
      { title: "Beans & grains bundle", category: "grain_staple", original: 1200, rescue: 520, qty: 6, images: [IMG.rice], description: "2kg rosecoco beans, 2kg maize flour and 1kg green grams.", dietary: ["vegan"] },
    ],
  },
  {
    owner: "Omar Sheikh", email: "burgerhub@vendors.co.ke", businessName: "Burger Hub Kenya", businessType: "restaurant",
    neighborhood: "South B", address: "Mchumbi Rd", city: "Nairobi", rating: 4.3, status: "approved", cover: IMG.burgerFries,
    description: "Smash burgers and loaded fries. Late-night surplus at closing prices.",
    listings: [
      { title: "Smash burger combo", category: "prepared_meal", original: 900, rescue: 380, qty: 6, images: [IMG.burger, IMG.burgerFries], description: "Double smash burger with fries — assembled fresh at pickup.", allergens: ["gluten", "dairy"] },
    ],
  },
  {
    owner: "Catherine Mueni", email: "sarovahotel@vendors.co.ke", businessName: "Serena Heights Hotel", businessType: "hotel",
    neighborhood: "Upper Hill", address: "Ralph Bunche Rd", city: "Nairobi", rating: 4.8, status: "approved", cover: IMG.spread,
    description: "Five-star breakfast buffet surplus, packed hygienically by our kitchen team.",
    listings: [
      { title: "Buffet breakfast box", category: "prepared_meal", original: 1800, rescue: 650, qty: 10, images: [IMG.pancakes, IMG.eggs], description: "Pancakes, sausages, eggs, fruit and pastries from the morning buffet." },
      { title: "Lunch buffet takeaway", category: "prepared_meal", original: 2200, rescue: 800, qty: 8, images: [IMG.spread, IMG.plated], description: "Chef's selection of mains and sides from the lunch buffet." },
    ],
  },
  {
    owner: "Ruth Akinyi", email: "tamu@vendors.co.ke", businessName: "Tamu Treats", businessType: "bakery",
    neighborhood: "Kasarani", address: "Thika Road Mall", city: "Nairobi", rating: 0, status: "pending",
    cover: IMG.pastries, description: "Cupcakes and mandazi for every celebration.", listings: [],
  },
  {
    owner: "George Kamau", email: "quickbites@vendors.co.ke", businessName: "Quick Bites Express", businessType: "restaurant",
    neighborhood: "Embakasi", address: "Outering Rd", city: "Nairobi", rating: 0, status: "pending",
    cover: IMG.burger, description: "Fast food for the busy commuter.", listings: [],
  },
  {
    owner: "Susan Nyambura", email: "juicebar@vendors.co.ke", businessName: "Uncle Joe Juice Bar", businessType: "cafe",
    neighborhood: "Rongai", address: "Magadi Rd", city: "Kajiado", rating: 0, status: "rejected",
    statusReason: "Food handler certificate was expired. Please upload a current certificate and reapply.",
    cover: IMG.juice, description: "Fresh juices and smoothies.", listings: [],
  },
];

export const SEED_FLAG_REASONS = [
  "Portion was much smaller than the photo suggested.",
  "Pickup time listed did not match the store hours.",
  "Item looked older than described.",
];
