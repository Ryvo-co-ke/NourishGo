/**
 * Leadership shown on /about and /about/founders/[slug].
 * Founder profiles shown on the about page and individual founder pages.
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
  "benjamin-omondi": {
    slug: "benjamin-omondi",
    name: "Mr. Benjamin Omondi",
    role: "Co-founder & Chief Executive",
    focus: "Leadership and company vision",
    image: "/images/founder1.jpg",
    imageAlt: "Mr. Benjamin Omondi, Co-founder and Chief Executive of NourishGo",
    paragraphs: [
      "As Co-founder and Chief Executive, Mr. Benjamin Omondi leads NourishGo and its work to make surplus food easier to discover and rescue.",
      "He helps guide the company's vision and growth as NourishGo connects food businesses with people looking for good food at a better price.",
    ],
  },
  "claudiah-mwavari": {
    slug: "claudiah-mwavari",
    name: "Claudiah Mwavari",
    role: "Co-founder & Head of Trust and Safety",
    focus: "Trust, safety and community",
    image: "/images/founder2.jpg",
    imageAlt: "Claudiah Mwavari, Co-founder and Head of Trust and Safety at NourishGo",
    paragraphs: [
      "As Co-founder and Head of Trust and Safety, Claudiah Mwavari helps build a marketplace people can use with confidence.",
      "She focuses on trust, safety and the community experience across NourishGo.",
    ],
  },
};

export const FOUNDER_LIST = Object.values(FOUNDERS);
