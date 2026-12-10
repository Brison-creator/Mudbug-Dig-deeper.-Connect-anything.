/*
 * Mudbug site settings. Everything about prices and payment lives in this one file.
 * Edit a value, save, and the site picks it up. No build step.
 *
 * TO TURN PAYMENTS ON
 *   1. In Stripe, create one Payment Link per top-up below (Stripe Dashboard > Payment Links).
 *      Set each link's "After payment" to redirect to  <your site>/thanks.html
 *   2. Paste each link (it starts with https://buy.stripe.com/) into `stripeLink` below.
 *   3. Flip the master switch below to true.
 *   Leave the switch off until the hosted Mudbug service can deliver what people pay for.
 */
window.MUDBUG = {
  /* Master switch for the Buy buttons. false = buttons show "Opens soon" and take no money. */
  checkoutLive: false,

  /*
   * Optional. Once the hosted service has its own "add funds" page (the better long-term route,
   * because it ties each payment to a signed-in account), put its https address here.
   * Every pay button then goes there with ?amount=25 (or 50, 100...) and the Payment Links below are ignored.
   */
  accountUrl: "",

  /* Optional. A sign-up form URL (Tally, Google Forms, ...). Shown while checkout is off. */
  waitlistUrl: "",

  /* Optional contact address for "Talk to us". Leave "" to send people to the NOHM site. */
  contactEmail: "",

  links: {
    nohm: "https://nohm.app",
    privacy: "https://nohm.app/privacy",
    terms: "https://nohm.app/terms",
    github: "https://github.com/Brison-creator/Mudbug-Dig-deeper.-Connect-anything."
  },

  /* The strip under the navigation. Set `text` to "" to hide it. */
  announcement: {
    text: "Unreadable sites are free. You pay only for results Mudbug could read.",
    short: "Unreadable sites are free.",
    cta: "See pricing",
    href: "pricing.html"
  },

  currency: "$",

  /* One-time credit for a new account, in dollars. 0 hides every mention of it. */
  freeCredit: 2,

  /* Price per unit for each of the four tools. */
  tools: [
    {
      id: "find",
      name: "Find businesses",
      fn: "mudbug_find_businesses",
      chips: ["Up to 25 companies", "Skipped sources listed"],
      price: 0.05,
      unit: "per search",
      short: "per search",
      desc: "Up to 25 candidate companies from live web search, with directories and listicles set aside.",
      note: "A search that returns nothing is free."
    },
    {
      id: "enrich",
      name: "Batch enrich",
      fn: "mudbug_batch_enrich",
      chips: ["Emails", "Phones", "Socials", "Tech names"],
      price: 0.03,
      unit: "per company",
      short: "per company",
      desc: "One row per company: name, description, emails, phones, socials and technology names. Up to 25 per call.",
      note: "Unreadable rows are free."
    },
    {
      id: "dig",
      name: "Dig company",
      fn: "mudbug_dig_company",
      chips: ["Up to 10 pages", "Source links", "Buying signals"],
      price: 0.15,
      unit: "per profile",
      short: "per profile",
      desc: "A full account profile from up to 10 pages: contacts with source links, addresses, tech stack and buying signals.",
      note: "Blocked, captcha and login-walled sites are free."
    },
    {
      id: "tech",
      name: "Check tech and socials",
      fn: "mudbug_check_tech_and_socials",
      chips: ["86 technologies", "Evidence", "Socials"],
      price: 0.02,
      unit: "per website",
      short: "per website",
      desc: "Detected technologies with the evidence for each, plus the company's official social profiles.",
      note: "Unreadable sites are free."
    }
  ],

  /* What people can buy. `stripeLink` is the Stripe Payment Link for that amount. */
  packs: [
    { id: "wallet-25",  amount: 25,  label: "Starter",  blurb: "Enough to build and enrich a first list.", stripeLink: "" },
    { id: "wallet-50",  amount: 50,  label: "Builder",  blurb: "A month of steady prospecting for one person.", stripeLink: "", badge: "Most picked" },
    { id: "wallet-100", amount: 100, label: "Team",     blurb: "Shared research for a small sales team.", stripeLink: "" },
    { id: "wallet-250", amount: 250, label: "Agency",   blurb: "Lists for several clients at once.", stripeLink: "" }
  ],

  /* A worked example shown on the pricing page. Quantities only; totals are computed from the prices above. */
  example: {
    title: "A 25-company lead list",
    lines: [
      { tool: "find",   qty: 1,  label: "1 search" },
      { tool: "enrich", qty: 22, label: "22 companies enriched" },
      { free: true,     qty: 3,  label: "3 sites that could not be read" },
      { tool: "dig",    qty: 5,  label: "5 full profiles of the best fits" }
    ]
  },

  /* Pricing questions. Plain text; shown on the pricing page. */
  faq: [
    {
      q: "How does paying work?",
      a: "You add funds to a prepaid balance and each tool call draws from it at the listed price. There is no subscription and no seat fee."
    },
    {
      q: "What happens when a site cannot be read?",
      a: "You are not charged. If a site blocks automated access, shows a CAPTCHA, sits behind a login, or renders no readable text, Mudbug reports that status and the call costs nothing."
    },
    {
      q: "Is there a monthly plan?",
      a: "No. You top up when you need to. If your team wants invoicing or higher limits, talk to us."
    },
    {
      q: "What happens when my balance reaches zero?",
      a: "Tool calls stop and Mudbug tells your assistant the balance is empty. Nothing is charged automatically."
    },
    {
      q: "How do I pay?",
      a: "By card through Stripe. Stripe emails a receipt for every top-up. Mudbug never sees or stores your card number."
    },
    {
      q: "Can I get a refund?",
      a: "Yes, for unused funds from a top-up made in the last 30 days. Write to us from the email you paid with."
    }
  ]
};
