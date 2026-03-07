# Gharana Soaps

## Current State
Full website with product catalog, cart, Cash on Delivery checkout, celebrity ad section, coming soon cards for Blinkit and Zepto, and an AI chatbot.

## Requested Changes (Diff)

### Add
- "Online Payment Coming Soon" notice in the checkout dialog — shown alongside the Cash on Delivery payment method block, so customers know online payment is upcoming.
- A small "Online Payment Coming Soon" badge visible in the cart drawer footer as well.

### Modify
- CheckoutDialog: add a secondary info card below or alongside the COD block indicating online payment is coming soon.
- CartDrawer footer: add a small badge/chip next to the "Cash on Delivery only" line hinting online payments are coming.

### Remove
- Nothing removed.

## Implementation Plan
1. In `CheckoutDialog`, add a styled info row after the COD payment block showing a "💳 Online Payment — Coming Soon" notice with appropriate muted styling.
2. In `CartDrawer` footer, update the COD note line to also show a small "Online payment coming soon" label.
