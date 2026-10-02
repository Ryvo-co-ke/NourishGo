/**
 * Leadership shown on /about and /about/founders/[slug].
 * Placeholder profiles — replace the names, roles and copy with the real team.
 */
export interface Founder {
  slug: string;
  name: string;
  role: string;
  focus: string;
  image: string;
  imageAlt: string;
  paragraphs: string[];
}

export const FOUNDERS: Record<string, Founder> = {
  "amina-wekesa": {
    slug: "amina-wekesa",
    name: "Amina Wekesa",
    role: "Co-founder & Chief Executive",
    focus: "Vendor partnerships and growth",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&q=80&auto=format&fit=crop",
    imageAlt: "Portrait placeholder for Amina Wekesa",
    paragraphs: [
      "Amina spent six years working with restaurant groups and hotel kitchens across Nairobi, where the same conversation kept coming up: good food, cooked well, thrown out at closing time because there was no dignified way to sell it.",
      "She started NourishGo to give that food a second route to a table — one that pays the kitchen back instead of asking it for charity.",
      "She leads vendor partnerships and spends most of her week in kitchens, markets and back-of-house corridors listening to the people who actually handle the food.",
    ],
  },
  "brian-otieno": {
    slug: "brian-otieno",
    name: "Brian Otieno",
    role: "Co-founder & Chief Technology Officer",
    focus: "Platform, payments and data",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900&q=80&auto=format&fit=crop",
    imageAlt: "Portrait placeholder for Brian Otieno",
    paragraphs: [
      "Brian builds the systems that make a rescue feel effortless: stock that cannot be oversold, payments that reconcile correctly, and a pickup code that works the first time on a busy counter.",
      "He cares about the unglamorous parts — clear error messages, honest money handling, and a codebase the next engineer can understand.",
      "Before NourishGo he worked on payments infrastructure for merchants across East Africa.",
    ],
  },
  "faith-chebet": {
    slug: "faith-chebet",
    name: "Faith Chebet",
    role: "Co-founder & Head of Trust and Safety",
    focus: "Food safety, moderation and community",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&q=80&auto=format&fit=crop",
    imageAlt: "Portrait placeholder for Faith Chebet",
    paragraphs: [
      "Faith makes sure surplus never means second-rate. She wrote the food-safety standards every NourishGo vendor agrees to and runs the moderation process behind them.",
      "Her background is in public health and community nutrition, and she believes trust is the only thing that makes a marketplace like this work.",
      "She reviews vendor applications personally and reads every report customers send.",
    ],
  },
};

export const FOUNDER_LIST = Object.values(FOUNDERS);
