# Gharana Soaps

## Current State
A full website for Gharana Soaps with hero section, products grid (6 products with cart), Coming Soon section (Blinkit/Zepto), Why Choose Us section, customer reviews, AI chatbot widget, and a footer with No Return Policy.

## Requested Changes (Diff)

### Add
- A celebrity brand ambassador advertisement section featuring a Pankaj Tripathi-style actor
- The section should appear between the hero section and the products section (or between products and Coming Soon) for maximum visibility/traffic impact
- The ad banner shows the celebrity holding a Gharana soap, with a bold endorsement quote in Hindi/English
- A "Brand Ambassador" label, the celebrity's name, and a call-to-action button to scroll to products

### Modify
- App.tsx to insert the new celebrity ad section

### Remove
- Nothing

## Implementation Plan
1. Add a `CelebrityAdSection` component in App.tsx using the generated image `/assets/generated/celebrity-ad-banner.dim_800x500.jpg`
2. Place the section between hero and products sections
3. Include bold quote, name badge, and a CTA button
4. Apply deterministic `data-ocid` markers to the section and CTA
