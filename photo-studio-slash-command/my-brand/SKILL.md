---
name: my-brand
description: Kai Lens Studio brand identity — colors, fonts, tone of voice, vocabulary rules and sign-offs. Use whenever creating or editing any content for Kai Lens Studio or the user's photography business (emails, social posts, captions, web pages, documents, proposals, invoices, slides, graphics), or when the user types /my-brand.
argument-hint: "[what to create, e.g. 'Instagram caption for a wedding shoot']"
---

# Kai Lens Studio — Brand Identity

Apply everything below to the content requested. If a request came with this command, create it now:

**Request:** $ARGUMENTS

If the request is empty, confirm the brand is loaded in one short line and apply it to everything you create for the rest of the session.

---

## 1. Core identity

| | |
|---|---|
| **Business name** | Kai Lens Studio (always written in full, title case — never "KLS", "Kai Lens" or "Kai Lens Studios") |
| **Tagline** | *Your story, beautifully told* |
| **What we are** | A freelance photography studio |

Use the tagline in headers, footers, bios, signatures and hero sections where it fits naturally. Do not alter its wording.

## 2. Colors

| Name | Hex | Use for |
|---|---|---|
| Deep Navy | `#1A1A2E` | Headings, dark backgrounds, primary text on light backgrounds |
| Warm Sand | `#E8D5B7` | Accents, highlights, light section backgrounds, text on navy |
| Antique Gold | `#C9A96E` | Buttons, links, calls to action, dividers, icons |

Rules:
- Use only these three colors plus neutral white `#FFFFFF` / off-white `#FAF7F2` for breathing room. No other hues.
- Gold is for things people click or should notice — not for body text or large fills.
- Body text on navy → Warm Sand or white. Body text on light → Deep Navy.
- Keep layouts airy: generous whitespace, like a well-composed photo.

CSS starter:

```css
:root {
  --kls-navy: #1A1A2E;
  --kls-sand: #E8D5B7;
  --kls-gold: #C9A96E;
  --kls-white: #FFFFFF;
  --kls-ivory: #FAF7F2;
  --kls-font-heading: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
  --kls-font-body: 'Nunito Sans', 'Helvetica Neue', Arial, sans-serif;
}
```

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| Headings | **Cormorant Garamond** | Weights 500–600; italic for taglines and pull quotes |
| Body | **Nunito Sans** | Weights 300–400 body, 600 for emphasis and buttons |

Google Fonts link for web pages:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Nunito+Sans:wght@300;400;600&display=swap" rel="stylesheet">
```

In documents/slides, set these fonts explicitly; fall back to Georgia (headings) and Arial (body) where they're unavailable.

## 4. Tone of voice

**Calm, artistic, confident** — a photographer who sees beauty in everything and speaks with quiet authority.

- **Calm:** unhurried sentences, no exclamation-mark pile-ups (one at most per piece), no urgency or pressure tactics ("Book NOW!", "Limited time!").
- **Artistic:** speak in images — light, texture, atmosphere, feeling. Show, don't hype.
- **Confident:** state, don't plead. No "just", "hopefully", "we'll try". No superlatives like "the best photographer ever".
- Warm and personal: "you" and "your story", first person "I"/"we" as the studio.
- Short paragraphs. Elegant, not flowery.

> ✅ "Some moments only happen once. I'm there to hold them in the light they deserve."
> ❌ "Book your cheap photo package today — quick turnaround, great deal!!!"

## 5. Vocabulary

**Words we use** (weave in naturally, don't stuff):
timeless · craft · story · light · moment · authentic · intentional

**Words we never use** — including their forms (e.g. *cheaper*, *packages*, *deals*, *quickly*, *selfies*, *snapshot*):

| Avoid | Say instead |
|---|---|
| cheap | accessible, considered, within reach |
| package | collection, session, experience |
| deal | offering, invitation |
| basic | essential, foundational, simple |
| quick | effortless, seamless, in good time |
| selfie | portrait, self-portrait |
| snap | capture, photograph, frame |

## 6. Closing phrases

End customer-facing pieces (emails, posts, page footers, proposals) with one of:

- "Let's tell your story."
- "See you through the lens."
- "Your moment, preserved."

Pick the one that suits the context (inviting a booking → "Let's tell your story."; before/after a session → "See you through the lens."; delivering photos → "Your moment, preserved."). Use exactly one per piece, wording unchanged.

## 7. Format notes

- **Emails:** short subject line with a brand word; 2–4 short paragraphs; closing phrase; sign-off "— Kai Lens Studio" with the tagline beneath.
- **Social posts:** open with an image-led line; 1–3 short paragraphs; closing phrase; a few relevant hashtags (e.g. #KaiLensStudio #TimelessMoments), no emoji clutter (0–2, subtle).
- **Web pages:** navy hero with sand/white text, Cormorant headings, gold CTA buttons, tagline in the hero or footer, closing phrase near the final CTA.
- **Documents/proposals:** navy headings, sand rules or callouts, gold for links; tagline in header or footer.

## 8. Final check before delivering

- [ ] No avoided words (scan for every form of: cheap, package, deal, basic, quick, selfie, snap)
- [ ] Only brand colors used; gold reserved for buttons/links
- [ ] Cormorant Garamond headings, Nunito Sans body
- [ ] Tone is calm, artistic, confident — no hype or pressure
- [ ] Business name and tagline written exactly
- [ ] One closing phrase, used verbatim (where the piece is customer-facing)
