---
name: card
description: Design and implement clean, image-led responsive cards for listings, products, places, and recommendations, with compact metadata, subtle borders, and accessible interactions.
argument-hint: "[card type or content]"
---

# Card UI Design

Use `/card` when creating, redesigning, or standardizing cards and card grids. Use the user's supplied reference as visual direction: image-led cards with concise details, compact badges and metadata, and a clear action. Reuse the composition, not the reference image's exact content.

## Visual direction

- Keep the card content easy to scan: prominent image, optional small badge, concise title, one-line summary or price, a compact metadata row, optional chips, and a clear action.
- Place badges over images only when they remain readable; use a restrained surface and strong contrast.
- Use a consistent image aspect ratio within a grid and `object-cover`. Set meaningful alt text for informative images and empty alt text for decoration.
- Use a clean surface, subtle shadow, and thin 1px border when it helps separate cards from the page.
- Keep card corners small. In Tailwind, use `rounded-sm` for a small radius; `border-sm` is not a standard Tailwind utility. Use `border border-slate-200` for a subtle 1px border.
- Avoid oversized corner radii, heavy shadows, unnecessary gradients, and dense text.
- For photo-background cards, add a restrained dark overlay or bottom gradient so all overlaid text and actions remain readable.
- Keep spacing, typography, badges, metadata, and action placement consistent across sibling cards.

## Layout and interaction

- Use responsive grids that adapt from one column on narrow screens to the appropriate number of columns on larger screens; preserve usable card widths and avoid horizontal overflow.
- Align card actions consistently. Keep metadata compact and understandable with text labels, not icons alone.
- Use semantic `<article>` elements for independent items. Make the intended title or CTA a link/button; avoid nesting interactive elements or making an entire card clickable when it contains other controls.
- Add pointer cursors and restrained hover/focus feedback. Do not rely on hover for essential information or actions; support keyboard focus and touch.
- Respect `prefers-reduced-motion` for lift, scale, and entrance effects.
- Ensure text and over-image content meet contrast expectations, controls have visible focus, and badge/status meaning is not conveyed by color alone.

## Project workflow

1. Inspect the existing page, card components, React/Vite setup, Tailwind version, and design tokens before changing code.
2. Reuse the project's conventions, existing image assets, and icon package. Do not add a UI dependency for card styling.
3. Keep data and business logic unchanged unless requested. Avoid changing navigation and action behavior while restyling.
4. Validate desktop and mobile layouts, image cropping, text overflow, hover/focus states, and accessibility.
5. Run the smallest relevant existing build, lint, or test command and report any pre-existing warnings separately.

## Completion checklist

- [ ] Image, title, summary/price, metadata, optional badges/chips, and action have a clear hierarchy.
- [ ] Cards use a subtle 1px border when needed and only a small `rounded-sm` corner radius.
- [ ] Card grids and image ratios remain usable across mobile and desktop widths.
- [ ] Links/buttons are semantic and keyboard accessible; nested interactive elements are avoided.
- [ ] Images, overlays, focus states, and contrast are accessible.
- [ ] Existing business logic and project styling conventions are preserved.
