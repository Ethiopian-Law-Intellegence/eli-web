# Seber AI — Brand & Motion Identity Guidelines

> **Brand Name:** Seber AI (`ሰበር AI`)
> **Category:** Ethiopian Legal Intelligence Platform (Web & Telegram)
> **Positioning:** *The Final Word in Ethiopian Law.*

---

## 1. Brand Personality & Voice

- **Authoritative & Institutional:** Built to feel at home on a Supreme Court bench, a bank legal director's desk, or an enterprise boardroom (benchmark: Harvey AI, Bloomberg Law, Linear, Stripe).
- **Calm & Modern:** Restrained, high-clarity design with generous whitespace — never flashy, never cartoon/startup-cute, never generic neon-AI.
- **Copywriting Rules:**
  - Always use **Seber AI** / **Seber AI Web** (never `ELI`).
  - Refer to corpus scale as **over 1,000+ verified Ethiopian laws** / **ከ1,000 በላይ የተረጋገጡ የኢትዮጵያ ሕጎች**.
  - Use formal Amharic legal wording (e.g., **`ይፋዊ`** instead of `ኦፊሴላዊ`).
  - Avoid gimmicky emojis/AI sparkle icons (`✨`, `🤖`, `⚖️`, `🔗`) and em-dashes (`—`) in product UI.

---

## 2. Color System

| Role | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Signature Brand** | Deep Emerald | `#0B4F43` | Primary brand canvas, Telegram avatar background, primary accents |
| **UI Accent** | Emerald Active | `#0D6E5C` | Interactive links, active states, focus rings |
| **Primary Ink** | Obsidian Ink | `#0F1419` | Primary headings, high-contrast dark surfaces |
| **Prestige Accent** | Burnished Gold | `#B8924A` | Sparingly for official seals, badges, or subtle highlights |
| **Light Surface** | Warm Gazette Paper | `#F9F8F5` | Light-mode reading canvas (reduces glare, feels like legal paper) |
| **Dark Surface** | Slate Charcoal | `#121619` | Dark-mode workspace canvas |
| **Pure Mark** | Crisp White | `#FFFFFF` | Logo mark on Deep Emerald or Obsidian backgrounds |

---

## 3. Typography

- **English UI & Wordmark:** `Inter` or `Plus Jakarta Sans` (clean geometric sans; `SEBER` in semi-bold + `AI` lighter with clean spacing).
- **English Legal Headings (Optional Editorial):** `Newsreader` or `Libre Baskerville`.
- **Amharic UI:** `Noto Sans Ethiopic`.
- **Amharic Legal Headings & Memos:** `Noto Serif Ethiopic`.

---

## 4. Logo Mark — The Precision "S" Cut

### Symbolism
1. **Geometric "S" (Seber):** Constructed on clean 45-degree architectural lines for instant trademark recognition at any size (`16×16` favicon, Telegram circle, web header).
2. **Diagonal Center Cut (*Seber* / ሰበር):** Represents cutting through legal complexity and error to deliver the exact, binding legal answer.
3. **Rotational Symmetry (Balance & Justice):** Exact mirrored upper and lower halves symbolize fairness and equal weight — without cliché scales-of-justice clip-art.
4. **Folded Interlocking Ribbons:** Suggests bound legal volumes and interconnected statutes, regulations, directives, and Cassation precedents.

### Construction Rules
- Flat vector only — **no 3D bevels, no drop shadows, no gradients, no outer borders**.
- Built from **4 clean, independent geometric ribbon pieces** (2 upper, 2 lower) separated by uniform negative-space cuts.
- Maintain clear padding equal to at least 20% of the mark's width around all sides.

---

## 5. Motion & Logo Animation Specifications

Because the mark consists of 4 crisp vector pieces separated by 45-degree diagonal cuts, it animates smoothly at 60fps in **under 2 KB of SVG** (via CSS keyframes, Framer Motion in Next.js, or Lottie on mobile).

### Idea 1: Onboarding & Splash Reveal — *"The Precision Lock"*
- **Where to use:** App launch splash screen, first-time onboarding UI, and Telegram-to-Web handoff transitions.
- **Choreography (~1.2s total):**
  1. `0.0s – 0.6s`: The upper half glides inward along the 45° diagonal from the top-right; the lower half glides inward symmetrically from the bottom-left (`opacity: 0 -> 1`).
  2. `0.6s – 0.8s`: Both halves lock into exact rotational symmetry with a crisp magnetic deceleration curve (`cubic-bezier(0.22, 1, 0.36, 1)`), leaving the sharp diagonal center cut clearly defined.
  3. `0.8s – 1.2s`: The **`SEBER AI`** wordmark fades in calmly (`translateY: 6px -> 0`) beneath or beside the mark.
- **Feel:** Decisive, calm, and authoritative — never bouncy or playful.

### Idea 2: AI Thinking & Research Loader — *"Ribbon Pulse"*
- **Where to use:** While Seber AI is retrieving laws and drafting a legal memo (replaces generic spinning circles).
- **Choreography (continuous calm loop, ~1.8s per cycle):**
  - **Option A (Ribbon Trace):** A subtle luminance pulse (`opacity: 0.55 -> 1.0 -> 0.55`) flows sequentially across the 4 ribbon segments from top to bottom, suggesting structured legal reasoning.
  - **Option B (Precision Breath):** The upper and lower halves gently separate by `2px` along the 45° diagonal axis and smoothly lock back together.
- **Feel:** Quiet intelligence — signals active verification without distracting the user while reading.

### Idea 3: Navigation & Micro-Interaction — *"Diagonal Shift"*
- **Where to use:** Web navbar logo hover state, button transitions, and interactive brand touchpoints.
- **Choreography (~220ms):**
  - On hover, the upper and lower halves shift `1.5px` outward along the 45° diagonal cut (`transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1)`) and return cleanly on mouse leave.
- **Feel:** Tactile, engineered precision (Stripe / Linear caliber).

---

## 6. Brand Assets & Handles

- **Telegram Bot Handle (Target):** `@SeberAIBot` *(current dev handle: `@EliLegalBot`)*
- **Telegram Law Updates Channel (Target):** `@SeberAI`
- **Target Domains:** `seber.ai` / `seberai.com` / `seber.et`
- **Reference App Icon Concept:** `seber_ai_app_icon_1796297073766.jpg` (Deep Emerald `#0B4F43` + Pure White `#FFFFFF` Precision "S" Cut)
