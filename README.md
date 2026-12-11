# Mudbug website

**Dig deeper. Find real leads.** The salesman's assistant.

The marketing and pricing site for Mudbug, the lead-generation and account-research tools for AI assistants. Mudbug is a product of [NOHM](https://nohm.app).

This is a plain static site: HTML, one stylesheet, two small scripts. There is nothing to install and nothing to build.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home page: what Mudbug does, the four tools, honest outcomes, how a dig works, price summary, FAQ |
| `pricing.html` | Full pricing: price per tool, a worked example, top-ups with the pay buttons, FAQ |
| `thanks.html` | Where Stripe sends people after they pay |
| `404.html` | Not-found page |
| `assets/js/config.js` | **Every price, top-up, Stripe link and pricing FAQ.** The one file to edit |
| `assets/js/site.js` | Navigation, animations, and the code that turns `config.js` into the pricing sections |
| `assets/css/site.css` | All styling |

## Current prices

| What | Price | Charged when |
| --- | --- | --- |
| Find businesses | $0.05 per search | The search returns at least one company |
| Batch enrich | $0.03 per company | The site was read and the row has an email or a phone number |
| Dig company | $0.15 per profile | Three or more pages were read ($0.03 if only one or two) |
| Check tech and socials | $0.01 per website | The homepage was read |
| Blocked, CAPTCHA, login wall, error | Free | Never |

Top-ups are one-time payments of $25, $50 and $100. New accounts get $3 of free funds once, with no card. There is no subscription.

## Changing prices

Open `assets/js/config.js`. Each tool has a `price`, and each top-up has an `amount`. Change the number and save. The home page summary, the pricing grid, the "covers up to N companies" lines and the worked example are all calculated from those numbers, so they cannot drift apart. The pricing FAQ and the Dig company note use the same numbers through {packs}, {dig}, {digSmall} and {free}. The small-site price is `smallPrice` on the Dig tool. If you change a top-up amount, make a matching Payment Link in Stripe and paste it in.

## Turning payments on

The pay buttons are **off** by default (`checkoutLive: false`). While off, they read "Opens soon" and take no money, and the pricing page shows a notice saying checkout opens with the hosted service. Keep it that way until the hosted Mudbug service can deliver what people pay for.

The Stripe side is already set up in the NOHM LLC account: one product, "Mudbug wallet top-up", with three one-time prices and one Payment Link each. The three links are already in `assets/js/config.js`.

| Top-up | Payment Link |
| --- | --- |
| $25 Starter | `https://buy.stripe.com/6oU14n1OgauS5Vs7qm2VG02` |
| $50 Builder | `https://buy.stripe.com/fZubJ1fF6auS5Vs4ea2VG03` |
| $100 Agency | `https://buy.stripe.com/6oUeVd2SkbyWfw26mi2VG04` |

To switch on:

1. In Stripe, open **Settings > Business > Customer emails** and turn on **Successful payments**, so every buyer gets a receipt. Stripe only sends these if **Settings > Business > Public details** has your support contact details filled in, and only for real payments; test payments never send a receipt.
2. Set `contactEmail` in `assets/js/config.js` to a monitored address, so the "Contact us" link on `thanks.html` opens an email.
3. Set `checkoutLive: true` in `assets/js/config.js`.

A button only goes live if its link is a live `https://buy.stripe.com/...` Payment Link (test-mode links are ignored); anything else is ignored and the button stays off. If no link is usable, the whole site stays in its pre-launch wording even with the switch on.

Things to know about the links:

- **They are real.** Anyone who opens a link directly can pay, even while the site buttons are off. To make that impossible before launch, turn each link off in Stripe (**Payment Links >** the link **> Deactivate**) and turn it back on when you launch.
- **After paying**, the buyer sees Stripe's own confirmation page with a short Mudbug message. To send them to `thanks.html` instead, edit the link in Stripe and set **After payment** to redirect to `https://<your site>/thanks.html`.
- **Sales tax is not collected** on these links, the same as the other NOHM payment links. Stripe Tax collects nothing until a registration is added in the account. If your accountant says to collect, add the registration and switch on automatic tax on each link.
- **The card statement** shows the NOHM descriptor followed by `MUDBUG`.

Two things a static site cannot do by itself, which the hosted service has to handle:

- **Crediting the customer.** Stripe confirms payment to a server through its `checkout.session.completed` webhook. That server adds the funds to the customer's balance only when the session's `payment_status` is `paid`. If bank or other delayed payment methods stay enabled on the links, it must also handle `checkout.session.async_payment_succeeded` (credit then) and `checkout.session.async_payment_failed` (do not credit). The thank-you page alone is not proof of payment.
- **Metering.** Deducting from the balance per tool result happens in the Mudbug service, not here.

## Preview on your own computer

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Putting it online

The site's address is **mudbug.io**. The domain is registered in the AWS account (Route 53, auto-renew on) and its DNS points at GitHub Pages; the `CNAME` file in this repo tells GitHub which address to serve.

Any static host works. On GitHub Pages: repository **Settings > Pages > Deploy from a branch**, pick the branch and the `/ (root)` folder. All links in the site are relative, so it works at a custom domain or at `username.github.io/repository/`.

## Before launch

- **The hosted service.** The site only publishes prices. Taking payments needs the hosted Mudbug service: sign-in, a balance per account, a Stripe webhook that credits top-ups, and metering per result.
- **Search provider terms.** Check that the web search provider's terms allow a paid product built on its results, and get it in writing if they are unclear.
- **Tax, refunds and expiry.** Confirm with an accountant where top-ups are taxable, and settle the refund and expiry wording in the pricing FAQ (`faq` in `config.js`) before the first sale.
- **Contact address.** `contactEmail` in `config.js` is empty, so "Contact" and "Talk to us" go to the NOHM support page. Add an address to make them open an email instead.
- **Privacy and terms.** The footer links to NOHM's privacy and terms pages. Check that they cover Mudbug, or point `links.privacy` and `links.terms` at Mudbug's own.
- **Waitlist.** To collect interest before launch, put a form link in `waitlistUrl`; the pay buttons then read "Join the waitlist".
- **Sample data.** Every company, email address and phone number shown in the page mock-ups is fictional (`.example` domains and 555 numbers).

## Fonts

The crawfish logo is in `assets/img/mascot.png` (browser and phone icons are made from it).

Familjen Grotesk, Inter and Geist Mono are bundled in `assets/fonts/` under the SIL Open Font License. Their licence files sit beside them. No fonts, scripts or trackers are loaded from other sites.
