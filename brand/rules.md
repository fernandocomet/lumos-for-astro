---
sections:
  never:
    origin: authored
    confirmedAt: "2026-11-27T11:11:42.597Z"
  always:
    origin: authored
    confirmedAt: "2026-12-13T15:09:02.812Z"
---
# Rules

## Always

- Use only colors, fonts, spacing, sizing and radius values from the brand system.
- Reserve the primary (terracotta) color for the single main action on each screen.
- Use Inter Tight for headings and Figtree for body text.
- Use 8px radius for buttons and inputs, 16px for cards.
- Create depth with surface color and borders.
- Reuse existing Lumos components and styles before creating new ones.
- Write in English, in first person singular ("I").
- Follow the Vocabulary list: correct product spellings, no banned words.
- Mark missing content with a clear placeholder, e.g. `[TODO: …]`.
- Read work, services and vibecoding content from Sanity.
- Check every page on desktop, tablet and mobile before finishing.
- Meet basic accessibility: ordered semantic headings, alt text on images, visible focus states, AA color contrast.
- Use secondary (`#8A381C`) instead of primary for text links and colored text on white.
- Ask before adding dependencies, scripts or tracking, or changing brand system files.
- Pages only compose components: no raw section markup in page files. If a section needs something a component doesn't support, extend the component (or create a new one) instead of writing markup in the page.

## Never

- Add colors, gradients or fonts outside the brand system.
- Use more than one primary button per view.
- Use shadows.
- Use arbitrary pixel values for spacing or sizing.
- Write as "we" or sound like an agency.
- Invent clients, results, numbers, testimonials, awards or certifications.
- Hardcode or copy Sanity content into pages.
- Use hype language: cutting-edge, seamless, revolutionary, leverage, synergy.
