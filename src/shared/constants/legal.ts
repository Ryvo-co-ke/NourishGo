import { BRAND } from "./branding";

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDocument {
  slug: "terms" | "privacy" | "cookies" | "food-safety";
  title: string;
  eyebrow: string;
  summary: string;
  updated: string;
  sections: LegalSection[];
}

const CONTACT = `Questions about this document? Email ${BRAND.supportEmail} and we'll respond within five working days.`;
const UPDATED = "21 October 2026";

export const LEGAL_DOCUMENTS: Record<LegalDocument["slug"], LegalDocument> = {
  terms: {
    slug: "terms",
    title: "Terms of Service",
    eyebrow: "The agreement",
    summary: `These terms explain what you can expect from ${BRAND.name}, and what we expect from you when buying or selling surplus food.`,
    updated: UPDATED,
    sections: [
      {
        heading: "1. Who we are",
        paragraphs: [
          `${BRAND.name} is a marketplace that connects people with quality surplus food from restaurants, bakeries, hotels, supermarkets, farmers and food processors in Kenya.`,
          "We are a marketplace, not a food producer. Vendors prepare, store, describe and hand over the food. We provide the platform, the payment flow and the standards vendors agree to follow.",
        ],
      },
      {
        heading: "2. Using your account",
        bullets: [
          "You must be at least 18 years old to create an account.",
          "Give accurate details and keep your password private. You are responsible for activity under your account.",
          "Keep one active consumer account. If you close your consumer account, you may register again with the same email address; the new account will be separate from your archived account and its order history.",
          "Vendors may hold one store per registered business.",
          "Tell us immediately at " + BRAND.supportEmail + " if you think someone else is using your account.",
        ],
      },
      {
        heading: "3. Reserving and paying",
        paragraphs: [
          "When you reserve an item we hold it for you and take you to our payment provider. If payment is not completed within the hold window, the reservation is released and the item returns to sale.",
          "Prices are shown in Kenyan Shillings and include what the vendor charges for the item. The original price shown is the vendor's normal selling price for comparison.",
        ],
        bullets: [
          "A reservation is confirmed only after payment succeeds.",
          "You receive a pickup code. Show it to the vendor to collect your order.",
          "Surplus food is sold as available. Contents of surprise bags vary and cannot be chosen.",
        ],
      },
      {
        heading: "4. Collection, cancellations and refunds",
        paragraphs: [
          "You must collect within the pickup window shown on the listing. Food is prepared surplus with a short life, so uncollected orders cannot be held over and are not automatically refunded.",
        ],
        bullets: [
          "Unpaid reservations can be cancelled by you at any time before payment.",
          "If a vendor cannot fulfil a paid order, or the food is not as described, contact us within 24 hours and we will investigate and refund where appropriate.",
          "Refunds are returned through the original payment method and may take several working days to appear.",
        ],
      },
      {
        heading: "5. Rules for vendors",
        bullets: [
          "Only list food that is safe, correctly described and genuinely surplus.",
          "Hold the licences and food-handling approvals required for your business under Kenyan law.",
          "List allergens accurately and honour the pickup window and price you publish.",
          "Rescue prices must be at least 30% below your normal selling price.",
          "Confirm each handover using the customer's pickup code.",
        ],
        paragraphs: [
          "Reports from customers are reviewed by our team. Upheld reports remove the listing and add a strike to the store. Three upheld strikes suspends the store automatically.",
        ],
      },
      {
        heading: "6. Fees and payouts",
        paragraphs: [
          "Buyers pay the price shown at checkout. Where a commission or service fee applies to vendors, it is disclosed in the vendor agreement before any listing goes live. Payouts are made to the account details a vendor provides and is responsible for keeping accurate.",
        ],
      },
      {
        heading: "7. What we are responsible for",
        paragraphs: [
          "We work to keep the service available, accurate and secure, and to verify vendors before they sell. We are not responsible for the preparation, storage or condition of food, which remains the vendor's legal responsibility.",
          "Nothing in these terms limits any liability that cannot be limited under Kenyan law, including liability for death or personal injury caused by negligence.",
        ],
      },
      {
        heading: "8. Suspension and ending your account",
        paragraphs: [
          "You can close your consumer account from your account page. We archive closed accounts rather than erase linked order, payment, safety and audit records that we need to retain for legal, accounting, security or dispute-resolution purposes. Your email address becomes available for a new registration; a new account does not restore access to the archived account or its history. We may suspend or close an account that breaks these terms, puts people at risk, or is used fraudulently. We will tell you why unless we are legally prevented from doing so.",
        ],
      },
      {
        heading: "9. Changes and governing law",
        paragraphs: [
          "We may update these terms as the service grows. Material changes will be announced in the app or by email before they take effect.",
          "These terms are governed by the laws of Kenya, and the courts of Kenya have jurisdiction over any dispute.",
          CONTACT,
        ],
      },
    ],
  },

  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    eyebrow: "Your data",
    summary: `How ${BRAND.name} collects, uses and protects your personal data, in line with Kenya's Data Protection Act, 2019.`,
    updated: UPDATED,
    sections: [
      {
        heading: "1. Who controls your data",
        paragraphs: [
          `${BRAND.name} is the data controller for the personal data described here. You can reach our data protection contact at ${BRAND.supportEmail}.`,
        ],
      },
      {
        heading: "2. What we collect",
        bullets: [
          "Account details: name, email address, phone number, optional profile photograph and a securely hashed password.",
          "Vendor details: business name, type, address, contact number and licence or food-handler reference.",
          "Transaction data: reservations, pickup codes, payment references, amounts and status.",
          "Content you provide: listing text and photographs, and reports you submit about listings.",
          "Technical data: IP address and basic request information used for security and rate limiting. If Google Analytics is enabled, usage and device data used to measure visits and page activity.",
        ],
        paragraphs: ["We never store your full card details or M-Pesa PIN. Payments are handled by our payment provider."],
      },
      {
        heading: "3. Why we use it, and our lawful basis",
        bullets: [
          "To provide the service — performance of our contract with you: accounts, reservations, pickups and payouts.",
          "To keep people safe — legitimate interest and legal obligation: vendor verification, moderation, fraud prevention and audit records.",
          "To communicate — performance of contract: reservation confirmations, pickup receipts and account emails.",
          "To understand site usage and improve the service — when configured, Google Analytics measures visits and page activity.",
        ],
        paragraphs: ["We do not sell your personal data, and we do not send marketing email without your consent."],
      },
      {
        heading: "4. Who we share it with",
        bullets: [
          "Vendors: your name and order details, so they can prepare and hand over your food.",
          "Paystack: to process payments securely.",
          "Cloudinary: to host listing images uploaded by vendors and optional profile photographs uploaded by account holders.",
          "Our email provider: to deliver transactional messages.",
          "Google: to provide Google Analytics usage measurement when it is enabled.",
          "Authorities: where we are legally required to disclose information.",
        ],
      },
      {
        heading: "5. How long we keep it",
        paragraphs: [
          "Active account data is kept while your account is open. When a consumer closes an account, the account is archived and its identity and linked records are retained so orders, payments, safety issues and audit history remain traceable. Archived records are not used to authenticate the closed account; its email may be used for a new, separate registration. Transaction and audit records are kept for seven years to meet tax, accounting and food-safety obligations. Password reset tokens expire within the hour and are deleted afterwards.",
        ],
      },
      {
        heading: "6. Your rights",
        bullets: [
          "Ask for a copy of the personal data we hold about you.",
          "Ask us to correct data that is wrong or incomplete.",
          "Ask us to delete data we no longer need to keep.",
          "Close your consumer account from your account page. Some account and transaction information will remain archived where retention is required for legal, accounting, safety, security or audit purposes.",
          "Object to, or ask us to restrict, certain processing.",
          "Complain to the Office of the Data Protection Commissioner (ODPC) in Kenya.",
        ],
        paragraphs: [`To exercise any of these, email ${BRAND.supportEmail}. We respond within the statutory timeframe.`],
      },
      {
        heading: "7. Security",
        paragraphs: [
          "Passwords are hashed with bcrypt and never stored in readable form. Sessions use signed, http-only cookies. Access to production data is limited to staff who need it, and privileged actions are written to an audit log.",
          CONTACT,
        ],
      },
    ],
  },

  cookies: {
    slug: "cookies",
    title: "Cookie Policy",
    eyebrow: "Cookies",
    summary: `${BRAND.name} uses essential session cookies and, when configured, Google Analytics cookies to understand how the service is used.`,
    updated: UPDATED,
    sections: [
      {
        heading: "What we use",
        bullets: [
          "Session cookie — keeps you signed in after you log in. Strictly necessary, expires after seven days or when you log out.",
          "Google Analytics cookies — when analytics is enabled, Google Analytics 4 may use cookies such as _ga to distinguish browsers and measure site visits.",
        ],
        paragraphs: [
          "We do not use advertising cookies or profiling scripts. Google Analytics is used for site-usage measurement only when a Measurement ID is configured.",
        ],
      },
      {
        heading: "Managing cookies",
        paragraphs: [
          "You can clear or block cookies in your browser settings. Blocking the session cookie means you will not be able to stay signed in, reserve food or use the vendor and admin dashboards. Blocking analytics cookies prevents Google Analytics from recognizing returning browsers.",
          CONTACT,
        ],
      },
    ],
  },

  "food-safety": {
    slug: "food-safety",
    title: "Food Safety Standards",
    eyebrow: "Trust & safety",
    summary: "Surplus does not mean second-rate. These are the standards every vendor agrees to before selling.",
    updated: UPDATED,
    sections: [
      {
        heading: "What vendors must do",
        bullets: [
          "Hold valid business and food-handling approvals required by their county and by Kenyan law.",
          "Only list food that is still safe and of good quality at the time of collection.",
          "Keep hot food hot and cold food cold until handover, using appropriate storage.",
          "Describe items honestly, including known allergens and the date prepared where relevant.",
          "Set a pickup window that ends while the food is still good.",
          "Pack food in clean, food-safe packaging.",
        ],
      },
      {
        heading: "What we do",
        bullets: [
          "Review every vendor application before a store can publish listings.",
          "Enforce a maximum pickup window so nothing is listed for too long.",
          "Run a moderation queue where any customer can report a listing.",
          "Remove listings and strike stores when a report is upheld, with automatic suspension after three strikes.",
          "Keep an audit record of every moderation decision.",
        ],
      },
      {
        heading: "What we ask of you",
        bullets: [
          "Collect within the pickup window — this is what keeps surplus food safe.",
          "Eat prepared meals the same day unless the vendor says otherwise.",
          "Refrigerate or freeze anything you are not eating immediately.",
          "Always check the allergen information before eating, especially for surprise bags.",
          "Report anything that seems wrong. Reports go straight to our moderation team.",
        ],
      },
      {
        heading: "Reporting a problem",
        paragraphs: [
          `If food arrives in poor condition, or is not as described, report the listing from its page or email ${BRAND.supportEmail} within 24 hours. Include your pickup code and a photograph if you can. Suspected foodborne illness is escalated to our operations team immediately and may be reported to the relevant county health authority.`,
        ],
      },
    ],
  },
};

export const LEGAL_NAV = [
  { label: "Terms of Service", slug: "terms" as const },
  { label: "Privacy Policy", slug: "privacy" as const },
  { label: "Cookie Policy", slug: "cookies" as const },
  { label: "Food Safety", slug: "food-safety" as const },
];
