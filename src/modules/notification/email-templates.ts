import type { EmailMessage } from "@/domain/notification/email-sender";
import { BRAND } from "@/shared/constants/branding";
import { THEME } from "@/shared/constants/theme";
import { formatDateTime, formatMoney, formatTime } from "@/shared/utils";

const C = THEME.colors;

const escapeHtml = (value: string | number) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

interface Block {
  heading: string;
  intro: string;
  body?: string[];
  highlight?: { label: string; value: string };
  cta?: { label: string; href: string };
  footnote?: string;
}

/** One HTML shell for every transactional email — inline styles for mail clients. */
function render(block: Block): { html: string; text: string } {
  const paragraphs = (block.body ?? [])
    .map((line) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#4b5563">${escapeHtml(line)}</p>`)
    .join("");

  const highlight = block.highlight
    ? `<table role="presentation" width="100%" style="margin:22px 0;border-collapse:separate">
         <tr><td align="center" style="background:${C.brand[50]};border:1px solid ${C.brand[100]};border-radius:16px;padding:18px">
           <p style="margin:0 0 6px;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:${C.brand[600]}">${escapeHtml(block.highlight.label)}</p>
           <p style="margin:0;font-size:30px;font-weight:800;letter-spacing:6px;color:${C.brand[700]}">${escapeHtml(block.highlight.value)}</p>
         </td></tr>
       </table>`
    : "";

  const cta = block.cta
    ? `<p style="margin:24px 0 0"><a href="${escapeHtml(block.cta.href)}" style="display:inline-block;background:${C.brand[600]};color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 26px;border-radius:999px">${escapeHtml(block.cta.label)}</a></p>`
    : "";

  const footnote = block.footnote
    ? `<p style="margin:22px 0 0;font-size:12px;line-height:1.6;color:#9ca3af">${escapeHtml(block.footnote)}</p>`
    : "";

  const html = `<!doctype html><html><body style="margin:0;padding:0;background:${C.cream};font-family:'Segoe UI',Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" style="background:${C.cream};padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:22px;overflow:hidden;box-shadow:0 12px 34px rgba(16,35,26,.08)">
        <tr><td style="background:${C.brand[700]};padding:22px 28px">
          <span style="font-size:20px;font-weight:800;color:#ffffff;letter-spacing:-.4px">nourish<span style="color:${C.accent[400]}">go</span></span>
        </td></tr>
        <tr><td style="padding:30px 28px 34px">
          <h1 style="margin:0 0 10px;font-size:22px;line-height:1.3;font-weight:800;color:${C.ink}">${escapeHtml(block.heading)}</h1>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#374151">${escapeHtml(block.intro)}</p>
          ${paragraphs}${highlight}${cta}${footnote}
        </td></tr>
        <tr><td style="background:${C.sand};padding:18px 28px">
          <p style="margin:0;font-size:12px;line-height:1.6;color:#6b7280">${escapeHtml(BRAND.name)} · ${escapeHtml(BRAND.base)}<br/>Good food deserves to be eaten.</p>
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`;

  const text = [block.heading, "", block.intro, ...(block.body ?? []), block.highlight ? `${block.highlight.label}: ${block.highlight.value}` : "", block.cta ? `${block.cta.label}: ${block.cta.href}` : "", block.footnote ?? ""]
    .filter(Boolean)
    .join("\n\n")
    .replace(/<[^>]+>/g, "");

  return { html, text };
}

const email = (to: string | string[], subject: string, block: Block): EmailMessage => ({
  to,
  subject: subject.replace(/[\r\n]+/g, " ").slice(0, 180),
  ...render(block),
});

const firstName = (name: string) => name.split(" ")[0];

export const emailTemplates = {
  welcome: (to: string, name: string, exploreUrl: string) =>
    email(to, `Karibu ${firstName(name)} — welcome to ${BRAND.name}`, {
      heading: `Welcome to ${BRAND.name}, ${firstName(name)} 🌱`,
      intro: "Your account is ready. You can now rescue quality surplus food from kitchens, bakeries and shops near you — at up to 70% off.",
      body: [
        "Here's how it works: reserve what you like, pay securely, then show your pickup code at the counter during the collection window.",
        "Every rescue keeps good food out of landfill. We'll track your impact as you go.",
      ],
      cta: { label: "Find food near you", href: exploreUrl },
    }),

  passwordReset: (to: string, name: string, resetUrl: string, minutes: number) =>
    email(to, `Reset your ${BRAND.name} password`, {
      heading: "Reset your password",
      intro: `Hi ${firstName(name)}, we received a request to reset your ${BRAND.name} password.`,
      body: [`This link works once and expires in ${minutes} minutes.`],
      cta: { label: "Choose a new password", href: resetUrl },
      footnote: `If you didn't ask for this, you can safely ignore this email — your password stays the same. Link: ${resetUrl}`,
    }),

  vendorApplicationReceived: (to: string, businessName: string) =>
    email(to, `We received your ${BRAND.name} vendor application`, {
      heading: "Application received ✅",
      intro: `Thanks for applying to sell on ${BRAND.name}. Our team is reviewing ${businessName} now.`,
      body: [
        "We check every vendor for food-safety basics before going live. Reviews usually take under 24 hours.",
        "You'll get an email the moment your store is approved, and you can start listing surplus straight away.",
      ],
    }),

  vendorApproved: (to: string, businessName: string, dashboardUrl: string) =>
    email(to, `${businessName} is now live on ${BRAND.name} 🎉`, {
      heading: "Your store is approved 🎉",
      intro: `${businessName} is live. Customers near you can now see and reserve your surplus food.`,
      body: [
        "Tip: list at the end of service, when you know exactly what's left. Price at least 30% below the original and set a realistic pickup window.",
        "When a customer arrives, enter their 6-character pickup code to confirm the handover.",
      ],
      cta: { label: "Create your first listing", href: dashboardUrl },
    }),

  vendorRejected: (to: string, businessName: string, reason: string, applyUrl: string) =>
    email(to, `Your ${BRAND.name} application needs changes`, {
      heading: "We need a bit more from you",
      intro: `We reviewed ${businessName} and can't approve it yet.`,
      body: [`Reason: ${reason}`, "Once that's sorted, reply to this email or reapply and we'll take another look right away."],
      cta: { label: "Update your application", href: applyUrl },
    }),

  vendorSuspended: (to: string, businessName: string, reason: string) =>
    email(to, `${businessName} has been suspended on ${BRAND.name}`, {
      heading: "Your store has been suspended",
      intro: `${businessName} is temporarily hidden from the marketplace and your listings are paused.`,
      body: [`Reason: ${reason}`, "Reply to this email once resolved and our team will review the suspension."],
    }),

  vendorReinstated: (to: string, businessName: string, dashboardUrl: string) =>
    email(to, `${businessName} is live again on ${BRAND.name}`, {
      heading: "Welcome back 🎉",
      intro: `${businessName} has been reinstated and your strikes have been cleared.`,
      body: ["You can publish surplus listings again right away."],
      cta: { label: "Open your dashboard", href: dashboardUrl },
    }),

  adminNewVendorAlert: (to: string[], businessName: string, ownerEmail: string, reviewUrl: string) =>
    email(to, `New vendor application: ${businessName}`, {
      heading: "A new vendor is waiting for review",
      intro: `${businessName} (${ownerEmail}) has applied to sell on ${BRAND.name}.`,
      cta: { label: "Review application", href: reviewUrl },
    }),

  reservationConfirmed: (
    to: string,
    input: { name: string; listingTitle: string; vendorName: string; address: string; pickupStart: Date; pickupEnd: Date; quantity: number; totalCents: number; pickupCode: string; accountUrl: string },
  ) =>
    email(to, `Reserved: ${input.listingTitle} — code ${input.pickupCode}`, {
      heading: "Your food is reserved 🎉",
      intro: `Thanks ${firstName(input.name)}! ${input.vendorName} is holding ${input.quantity} × ${input.listingTitle} for you.`,
      body: [
        `Pickup: ${formatDateTime(input.pickupStart)} – ${formatTime(input.pickupEnd)}`,
        `Where: ${input.address}`,
        `Paid: ${formatMoney(input.totalCents)}`,
      ],
      highlight: { label: "Show this code at pickup", value: input.pickupCode },
      cta: { label: "View my reservation", href: input.accountUrl },
      footnote: "Please collect within the pickup window — uncollected orders are released and cannot be refunded automatically.",
    }),

  vendorNewOrder: (to: string, input: { businessName: string; listingTitle: string; quantity: number; buyerName: string; totalCents: number; ordersUrl: string }) =>
    email(to, `New order: ${input.quantity} × ${input.listingTitle}`, {
      heading: "You've got an order 🛍️",
      intro: `${input.buyerName} reserved ${input.quantity} × ${input.listingTitle} from ${input.businessName} and has already paid ${formatMoney(input.totalCents)}.`,
      body: ["Have it packed and ready. Enter their pickup code when they arrive to complete the handover."],
      cta: { label: "View orders", href: input.ordersUrl },
    }),

  pickupCollected: (to: string, input: { name: string; listingTitle: string; vendorName: string; quantity: number; totalCents: number; savedCents: number; impactUrl: string }) =>
    email(to, `Collected: ${input.listingTitle} — thank you!`, {
      heading: "Enjoy your rescue 🌱",
      intro: `You collected ${input.quantity} × ${input.listingTitle} from ${input.vendorName}. That food is now going to be eaten instead of wasted.`,
      body: [`Paid: ${formatMoney(input.totalCents)} · You saved: ${formatMoney(input.savedCents)}`],
      cta: { label: "See your impact", href: input.impactUrl },
    }),
};
