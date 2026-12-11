/*
 * Mudbug site settings. Everything about prices and payment lives in this one file.
 * Edit a value, save, and the site picks it up. No build step.
 *
 * TO TURN PAYMENTS ON
 *   1. Each top-up below has its Stripe Payment Link in `stripeLink`.
 *      (To make a new one: Stripe Dashboard > Payment Links, one-time payment, and set
 *      "After payment" to redirect to  <your site>/thanks.html )
 *   2. In Stripe, Settings > Business > Customer emails, turn on "Successful payments"
 *      so every buyer gets a receipt. (Needs support contact details under
 *      Settings > Business > Public details; test payments send no receipt.)
 *   3. Flip the master switch below to true.
 *   Leave the switch off until the hosted Mudbug service can deliver what people pay for.
 */
window.MUDBUG = {
  /* Master switch for the Buy buttons. false = buttons show "Opens soon" and take no money. */
  checkoutLive: false,

  /*
   * Optional. Once the hosted service has its own "add funds" page (the better long-term route,
   * because it ties each payment to a signed-in account), put its https address here.
   * Every pay button then goes there with ?amount=25 (or 50, 100) and the Payment Links below are ignored.
   */
  accountUrl: "",

  /* Optional. A sign-up form URL (Tally, Google Forms, ...). Shown on the buttons while checkout is off. */
  waitlistUrl: "",

  /* Optional contact address for "Contact" and "Talk to us". Leave "" to send people to the NOHM support page. */
  contactEmail: "",

  links: {
    nohm: "https://nohm.app",
    privacy: "https://nohm.app/privacy",
    terms: "https://nohm.app/terms",
    github: "https://github.com/Brison-creator/Mudbug-Dig-deeper.-Connect-anything."
  },

  /* The strip under the navigation. `prelaunch` shows while checkout is off, `live` once it is on. Set text to "" to hide. */
  announcement: {
    prelaunch: {
      text: "Hosted service opening soon. Prices are published now, and unreadable sites will be free.",
      short: "Opening soon.",
      cta: "See pricing",
      href: "pricing.html"
    },
    live: {
      text: "Unreadable sites are free. You pay only for results Mudbug could read.",
      short: "Unreadable sites are free.",
      cta: "See pricing",
      href: "pricing.html"
    }
  },

  currency: "$",

  /* One-time free funds for a new account. Set amount to 0 to hide every mention of it. */
  freeTrial: {
    amount: 3,
    blurb: "Enough to try all four tools on your own kind of company before you pay.",
    limits: "Once per account, no card. Ends when the funds are spent, after 100 company lookups or 10 searches, or after 60 days, whichever comes first."
  },

  /* Price per unit for each of the four tools. */
  tools: [
    {
      id: "find",
      name: "Find businesses",
      fn: "mudbug_find_businesses",
      chips: ["Up to 25 companies", "Skipped sources listed"],
      price: 0.05,
      unit: "per search",
      desc: "Up to 25 candidate companies from live web search, with directories and listicles set aside.",
      note: "Charged when the search returns at least one company. Empty searches are free."
    },
    {
      id: "enrich",
      name: "Batch enrich",
      fn: "mudbug_batch_enrich",
      chips: ["Emails", "Phones", "Socials", "Tech names"],
      price: 0.03,
      unit: "per company",
      desc: "One row per company: name, description, emails, phones, socials and technology names. Up to 25 per call.",
      note: "Charged only when the row has an email or a phone number."
    },
    {
      id: "dig",
      name: "Dig company",
      fn: "mudbug_dig_company",
      chips: ["Up to 8 pages", "Source links", "Site signals"],
      price: 0.15,
      smallPrice: 0.03,
      unit: "per profile",
      desc: "A full account profile from up to 8 pages: contacts with source links, addresses, tech stack, and signals such as a careers page.",
      note: "Charged when 3 or more pages were read. A small site with only 1 or 2 readable pages is {digSmall}."
    },
    {
      id: "tech",
      name: "Check tech and socials",
      fn: "mudbug_check_tech_and_socials",
      chips: ["86 technologies", "Evidence", "Socials"],
      price: 0.01,
      unit: "per website",
      desc: "Detected technologies with the evidence for each, plus the company's official social profiles.",
      note: "Charged when the homepage was read."
    }
  ],

  /* What people can buy. `stripeLink` is the Stripe Payment Link for that amount. */
  packs: [
    { id: "wallet-25",  amount: 25,  label: "Starter", blurb: "A first list, found and enriched.", stripeLink: "https://buy.stripe.com/6oU14n1OgauS5Vs7qm2VG02" },
    { id: "wallet-50",  amount: 50,  label: "Builder", blurb: "Steady prospecting for a month or two.", stripeLink: "https://buy.stripe.com/fZubJ1fF6auS5Vs4ea2VG03" },
    { id: "wallet-100", amount: 100, label: "Agency",  blurb: "Lists for several clients at once.", stripeLink: "https://buy.stripe.com/6oUeVd2SkbyWfw26mi2VG04" }
  ],

  /* A worked example shown on the pricing page. Quantities only; totals are computed from the prices above. */
  example: {
    title: "A 25-company lead list",
    lines: [
      { tool: "find",   qty: 1,  label: "1 search" },
      { tool: "enrich", qty: 16, label: "16 companies with an email or phone" },
      { free: true,     qty: 6,  label: "6 readable sites with no email or phone" },
      { free: true,     qty: 3,  label: "3 sites that could not be read" },
      { tool: "dig",    qty: 5,  label: "5 full profiles of the best fits" }
    ],
    note: "An illustration at the prices above, not a promise. How many sites publish an email or phone varies by industry."
  },

  /* Pricing questions. Plain text; shown on the pricing page.
     In answers, {packs}, {dig}, {digSmall} and {free} are filled in from the numbers above.
     An entry marked freeOnly is left out when freeTrial.amount is 0. */
  faq: [
    {
      q: "Is there a subscription?",
      a: "No. You add {packs} to a prepaid balance and spend it at the listed prices. There is no monthly fee and no seat fee."
    },
    {
      q: "What am I charged for?",
      a: "Only results that came back usable. A search is charged when it returns at least one company. A tech check is charged when the homepage was read. An enriched company is charged only when the row has an email or a phone number. A full profile is {dig} when 3 or more pages were read, and {digSmall} for a small site with 1 or 2. Blocked, captcha, login-wall and error results are free."
    },
    {
      q: "Is this a contact database?",
      a: "No. Mudbug reads each company's own public website at the moment you ask. You get what the company publishes: often role addresses such as info@ or sales@, main phone numbers, social links, technologies, and plain facts such as whether there is a pricing or careers page. There are no direct-dial numbers, no LinkedIn data and no guessed addresses, and emails are not checked for deliverability."
    },
    {
      freeOnly: true,
      q: "What do I get for free?",
      a: "{free} of free funds, once, with no card. It ends when the {free} is spent, after 100 company lookups or 10 searches (counted whether or not they worked), or after 60 days, whichever comes first. It does not renew."
    },
    {
      q: "Can an AI assistant run up a big bill?",
      a: "No. The balance is prepaid and usage cannot take it below zero. Each account has a daily spending cap, $25 unless you lower it, and there is no automatic reload."
    },
    {
      q: "Does Mudbug use my Claude or ChatGPT allowance?",
      a: "Mudbug does the searching and reading and adds no AI charge of its own. Your assistant still has to read the results, so a long result such as a full company profile counts toward your own Claude or ChatGPT usage."
    },
    {
      q: "What if I spend the whole balance?",
      a: "The tools stop and tell your assistant the balance is empty. A batch runs as many companies as the balance covers and says so. Nothing is charged automatically."
    },
    {
      q: "Can I get a refund?",
      a: "Unused funds from a top-up can be refunded to the original payment method within 30 days, less the payment-processing fee, once per account. Used funds and free funds are not refundable. If we charge you in error, we put it back."
    },
    {
      q: "How do I pay, and can my team share?",
      a: "Through Stripe, by card or another method Stripe offers at checkout. Mudbug never sees your card number. One account has one balance. Teams that expect to spend $500 a month or more can ask for invoicing and higher limits."
    }
  ]
};
