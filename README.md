# Mudbug website

**Dig deeper. Connect anything.**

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

## Changing prices

Open `assets/js/config.js`. Each tool has a `price`, and each top-up has an `amount`. Change the number and save. The home page summary, the pricing grid, the "covers about N companies" lines and the worked example are all calculated from those numbers, so they cannot drift apart.

## Turning payments on

The pay buttons are **off** by default (`checkoutLive: false`). While off, they read "Opens soon" and take no money, and the pricing page shows a notice saying checkout opens with the hosted service. Keep it that way until the hosted Mudbug service can deliver what people pay for.

To switch on:

1. In the Stripe Dashboard, create one **Payment Link** per top-up (one-time payment, fixed amount).
2. On each link, set **After payment** to "Don't show confirmation page" and redirect to `https://<your site>/thanks.html`.
3. Paste each link (it starts with `https://buy.stripe.com/`) into the matching `stripeLink` in `assets/js/config.js`.
4. Set `checkoutLive: true`.

A button only goes live if its link is an `https` Stripe address; anything else is ignored and the button stays off.

Two things a static site cannot do by itself, which the hosted service has to handle:

- **Crediting the customer.** Stripe confirms payment to a server through its `checkout.session.completed` webhook. That server adds the funds to the customer's balance. The thank-you page alone is not proof of payment.
- **Metering.** Deducting from the balance per tool result happens in the Mudbug service, not here.

## Preview on your own computer

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Putting it online

Any static host works. On GitHub Pages: repository **Settings > Pages > Deploy from a branch**, pick the branch and the `/ (root)` folder. All links in the site are relative, so it works at a custom domain or at `username.github.io/repository/`.

## Before launch

- **Contact address.** `contactEmail` in `config.js` is empty, so "Contact" and "Talk to us" go to nohm.app. Add an address to make them open an email instead.
- **Privacy and terms.** The footer links to NOHM's privacy and terms pages. Check that they cover Mudbug, or point `links.privacy` and `links.terms` at Mudbug's own.
- **Waitlist.** To collect interest before launch, put a form link in `waitlistUrl`; the pay buttons then read "Join the waitlist".
- **Sample data.** Every company, email address and phone number shown in the page mock-ups is fictional (`.example` domains and 555 numbers).

## Fonts

Familjen Grotesk, Inter and Geist Mono are bundled in `assets/fonts/` under the SIL Open Font License. Their licence files sit beside them. No fonts, scripts or trackers are loaded from other sites.
