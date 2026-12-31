# Form doctor

Checkout and contact forms are often made on a laptop, and annoying on a phone: the page zooms in, the wrong keyboard opens, nothing fills in by itself. This script finds the reasons in the fields and suggests the change.

**Try it:** https://codepen.io/shoron-wordpress-shopify-developer/pen/rawBPZG

## Use it on your page

1. Open the page with the form in Chrome or Edge and press `F12`.
2. Turn on the device toolbar (`Ctrl+Shift+M`) and choose a phone, because sizes often differ there.
3. Copy [`form-doctor.js`](form-doctor.js), paste it into the **Console** and press Enter.
4. Run:

```js
formDoctor.check()
```

For one form only:

```js
formDoctor.check(document.querySelector(".checkout"))
```

It never reads what people typed, changes nothing and sends nothing anywhere.

## What it finds

| Problem | Suggested change |
|---|---|
| Text under 16px, which makes Safari on the iPhone zoom in | `font-size: 16px` |
| An email or phone field with the normal letter keyboard | `type="email"` or `type="tel"` |
| `type="number"` for a ZIP code, phone or card number | `type="text"`, with `inputmode="numeric"` where only digits are allowed |
| No `autocomplete`, or autofill turned off | The matching value, such as `autocomplete="postal-code"` |
| No label, or only a placeholder | A `<label>` |
| A field or checkbox smaller than 24px | More height, or a bigger box |

It guesses what a field asks for from its name, id, placeholder and label. WooCommerce names such as `billing_phone` are understood.

## Limits

- The guessing works for English field names. A coupon code or a quantity is left alone.
- It doesn't look inside iframes. Card fields from Stripe or PayPal are usually in one, and Shopify's own checkout can't be changed this way.
- It doesn't check error messages or whether the form is sent.
- The zoom itself was not tried on a real iPhone. The demo simulates it.
- Checked in a Chromium browser only.

## Tests

[`test.html`](test.html) has 22 fields. It compares the findings, applies every suggested change, and checks that nothing but a missing label is left. Serve the folder with any local web server and open it.

See also: [click-doctor](https://github.com/sasscoding1/click-doctor), for a button that does not react.

Made by [Sheikh Abu Sufian Shoron](https://github.com/sasscoding1), WordPress and Shopify developer at [Thecodude](https://thecodude.com/). Built with help from an AI coding assistant.
