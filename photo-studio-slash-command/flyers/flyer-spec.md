# Kai Lens Studio — Promotional Flyer Build Spec

Rebuild guide for Canva or PowerPoint. Matches `kai-lens-flyer.html` exactly.

## Canvas

| Tool | Setup |
|---|---|
| **Canva** | Create design → **A4 Document** (794 × 1123 px). Use the px values below as-is (Position panel: X / Y / W / H). |
| **PowerPoint** | Design → Slide Size → Custom: **21 × 29.7 cm, Portrait**. Convert px → cm by **× 0.0265** (e.g. 64 px ≈ 1.7 cm). |

Margins: 64 px left/right. Three-column grid: columns at x = 64, 299, 534 (each 196 px wide).

## Colors & fonts

| Swatch | Hex | Used for |
|---|---|---|
| Deep Navy | `#1A1A2E` | Hero, footer, all dark text |
| Warm Sand | `#E8D5B7` | Text on navy, photo placeholders, divider line |
| Antique Gold | `#C9A96E` | Button, short accent rules, footer tagline |
| Ivory | `#FAF7F2` | CTA band background |
| White | `#FFFFFF` | Page background, headline |

- **Headings:** Cormorant Garamond (in Canva and Google Fonts; in PowerPoint install it, or fall back to Georgia)
- **Body:** Nunito Sans (in Canva and Google Fonts; fallback Arial)

## Layout (top → bottom)

All values in px: **x, y, width, height**.

### 1 · Hero (0–380)
| Element | x, y, w, h | Style | Text |
|---|---|---|---|
| Navy rectangle | 0, 0, 794, 380 | fill `#1A1A2E` | — |
| Eyebrow | 64, 64, auto | Nunito Sans 600, 13 px, letter-spacing 4 (Canva: 400), Sand | KAI LENS STUDIO |
| Gold rule | 64, 98, 48, 1 | line `#C9A96E` | — |
| Headline | 64, 128, 640 | Cormorant Garamond 500, 62 px, line-height 1.08, White | Some moments / only happen once. |
| Subhead | 64, 292, 560 | Cormorant Garamond *Italic*, 24 px, Sand | I'm there to hold them in the light they deserve. |

### 2 · Photo strip (380–620)
Three image frames, **260 × 240**, at x = 0, 267, 534, y = 380 (7 px white gaps). Use your own photos: one wedding, one engagement, one portrait. Prefer warm, softly lit frames so they sit well beside navy and sand.

### 3 · Services (664–880)
| Element | x, y, w | Style | Text |
|---|---|---|---|
| Section title | centered, 664 | Cormorant Garamond 600, 34 px, Navy | What I photograph |
| Gold accent (×3) | col x, 730, 32 × 2 | `#C9A96E` | — |
| Column title (×3) | col x, 746, 196 | Cormorant Garamond 600, 26 px, Navy | Weddings / Engagements / Portraits |
| Column body (×3) | col x, 784, 196 | Nunito Sans 400, 13 px, line-height 1.65, Navy | see copy below |

### 4 · Call to action (893–1023)
| Element | x, y, w, h | Style | Text |
|---|---|---|---|
| Band | 0, 893, 794, 130 | fill Ivory, 1 px Sand top border | — |
| CTA title | 64, 921, 440 | Cormorant Garamond 600, 28 px, Navy | Now booking 2027 weddings & sessions |
| Contact line | 64, 964, 440 | Nunito Sans 400, 12 px, Navy | [website] · [email] · [@instagram] |
| Button | 534, 932, 196, 52 | fill Gold, square corners (≤2 px radius); text Nunito Sans 600, 13 px, letter-spacing 2, Navy, centered | BOOK A CONSULTATION |

### 5 · Footer (1023–1123)
| Element | x, y, w, h | Style | Text |
|---|---|---|---|
| Navy rectangle | 0, 1023, 794, 100 | fill Navy | — |
| Closing phrase | centered, 1043 | Cormorant Garamond *Italic*, 28 px, Sand | Let's tell your story. |
| Tagline | centered, 1083 | Nunito Sans 400, 11 px, letter-spacing 3, Gold, all caps | YOUR STORY, BEAUTIFULLY TOLD |

## Copy (ready to paste)

- **Eyebrow:** KAI LENS STUDIO
- **Headline:** Some moments only happen once.
- **Subhead:** I'm there to hold them in the light they deserve.
- **Section title:** What I photograph
- **Weddings:** Your whole day, told with quiet care, from first light to the last dance.
- **Engagements:** Golden hour, the two of you, and nothing to perform. Simply your story, as it is.
- **Portraits:** Authentic, intentional portraits for individuals and families, crafted to be timeless.
- **CTA title:** Now booking 2027 weddings & sessions
- **Button:** BOOK A CONSULTATION
- **Closing:** Let's tell your story.
- **Tagline:** Your story, beautifully told

## Before printing
- Replace `[website]`, `[email]`, `[@instagram]` and the three photo placeholders.
- For print, export as **PDF Print** (Canva) or **PDF, Standard** (PowerPoint). Add 3 mm bleed if a print shop asks, and extend the navy hero and footer into it.
