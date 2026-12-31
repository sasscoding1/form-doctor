// Finds what makes a form annoying on a phone: zooming, wrong keyboard, no autofill, tiny fields.
// Paste into the browser console, then run: formDoctor.check()

globalThis.formDoctor = (() => {
  const style = (el) => el.ownerDocument.defaultView.getComputedStyle(el);

  // What a field asks for, read from its name, id, placeholder and label. The first match wins.
  const word = (list) => new RegExp(`(^|[^a-z])(${list})([^a-z]|$)`);
  const ASKS = [
    ["email", /e-?mail/], ["tel", word("phone|phone.?number|mobile|tel|telephone")],
    ["cc-number", /card.?(number|no\b)/],
    ["given-name", /first.?name|given.?name/], ["family-name", /last.?name|family.?name|surname/],
    ["postal-code", word("zip|zip.?code|post.?code|postal|postal.?code")],
    ["address-line2", /address.?(line)?.?2|apartment|suite/], ["address-line1", word("address|address.?(line)?.?1|street|street.?address")],
    ["address-level2", word("city|town")], ["country", word("country")], ["organization", word("company")],
    ["name", /full.?name|your.?name|^name /]
  ];
  const labelText = (el) => [...(el.labels || [])].map((l) => l.textContent.trim()).join(" ");
  function asks(el) {
    const text = [el.name, el.id, el.placeholder, labelText(el), el.getAttribute("aria-label")].filter(Boolean).join(" ").toLowerCase() + " ";
    return ASKS.find(([, test]) => test.test(text))?.[0];
  }

  function name(el) {
    return el.id ? "#" + el.id : el.name ? `[name="${el.name}"]` : el.classList[0] ? "." + el.classList[0] : el.tagName.toLowerCase();
  }
  function hasName(el) {
    const ids = (el.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean);
    return Boolean(labelText(el) || el.getAttribute("aria-label")?.trim() || el.title.trim() || ids.some((id) => el.ownerDocument.getElementById(id)?.textContent.trim()));
  }

  const SKIP = /^(hidden|submit|button|reset|image|file|range|color)$/;
  const TICK = /^(checkbox|radio)$/;

  function check(root = document) {
    const problems = [];
    for (const el of root.querySelectorAll("input, select, textarea")) {
      if (SKIP.test(el.type) || !el.offsetWidth || style(el).visibility !== "visible" || el.disabled) continue;
      const add = (id, reason, fix, change) => problems.push({ id, element: el, name: name(el), reason, fix, ...change });
      const wants = asks(el), tick = TICK.test(el.type), plain = el.type === "text";

      const size = parseFloat(style(el).fontSize);
      if (!tick && size < 16) add("zoom", `has ${size}px text, so an iPhone zooms in when you tap it`, "font-size: 16px", { css: "font-size: 16px" });

      if (wants === "email" && plain && el.inputMode !== "email") add("keyboard", "opens the letter keyboard, without an @ key", 'type="email"', { set: { type: "email" } });
      if (wants === "tel" && plain && !/tel|numeric/.test(el.inputMode)) add("keyboard", "opens the letter keyboard for a phone number", 'type="tel"', { set: { type: "tel" } });
      if (el.type === "number" && /^(tel|postal-code|cc-number)$/.test(wants)) {
        add("number", "is type=number, which refuses letters and spaces, and an arrow key changes the value", 'type="text"' + (wants === "postal-code" ? "" : ' inputmode="numeric"'), { set: wants === "postal-code" ? { type: "text" } : { type: "text", inputmode: "numeric" } });
      }

      const auto = el.getAttribute("autocomplete") ?? el.form?.getAttribute("autocomplete") ?? "";
      if (wants && !tick && /^(|on|off)$/.test(auto.trim())) {
        add("autofill", auto.trim() === "off" ? "turns autofill off, so people type it all by hand" : "does not tell the browser what to fill in", `autocomplete="${wants}"`, { set: { autocomplete: wants } });
      }

      if (!hasName(el)) add("label", el.placeholder ? "has only a placeholder, which disappears while you type" : "has no label, so screen readers cannot name it", `<label for="${el.id || "field-id"}">`);

      // A linked label is part of the tap area of a checkbox
      const areas = [el, ...(tick ? el.labels || [] : [])].map((x) => Math.min(x.offsetWidth, x.offsetHeight));
      if (Math.max(...areas) < 24) add("small", `is only ${el.offsetWidth} by ${el.offsetHeight}px, which is hard to hit with a thumb`, tick ? "width: 24px; height: 24px" : "min-height: 44px", { css: tick ? "width: 24px; height: 24px" : "min-height: 44px" });
    }
    if (problems.length) console.table(problems.map(({ name, reason, fix }) => ({ field: name, reason, fix })));
    else console.log("No problems found in the form fields.");
    return problems;
  }

  return { check };
})();
