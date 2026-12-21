# Shopify Athletic & Editorial Content Theme Kit

A comprehensive suite of **50 custom Liquid sections, 14 snippets, and 31 modular CSS/JS assets** (`mfi-*`) built on top of Shopify Dawn for an athletic apparel and evidence-based fitness/nutrition editorial storefront.

## Architectural Highlights

- **Content & Editorial Hubs**: Dedicated modular templates for Training, Nutrition, Supplements, and Education libraries (`mfi-training-*`, `mfi-nutrition-*`, `mfi-education-*`, `mfi-supplements-*`), plus interactive reference tables (`mfi-reference-tables.js` / `.css`).
- **Storefront & PDP Engineering**:
  - `mfi-main-product.liquid`, `mfi-pdp-media.liquid`, `mfi-product-specs.liquid`, `mfi-product-reviews.liquid`
  - `mfi-resolve-swatch-color.liquid` — Deterministic apparel color swatch resolution with variant image switching.
  - `mfi-recently-viewed.liquid` / `.js` / `.css` — Client-side recently viewed product rail.
  - `mfi-product-schema.liquid` & `mfi-article-schema.liquid` — Structured JSON-LD SEO markup.
- **Design System & Motion**:
  - Centralized typography & color token snippets (`mfi-color-tokens.liquid`, `mfi-section-typography.liquid`, `mfi-type-tokens.css`) and scroll-triggered motion controllers (`mfi-home-motion.js`, `mfi-product-motion.js`).

## Scope & Licensing

Contains only original `mfi-*` Liquid, CSS, and JavaScript files. Stock Dawn theme files, raw migration backups, and brand photography/logos are excluded. Licensed under the [MIT License](LICENSE).
