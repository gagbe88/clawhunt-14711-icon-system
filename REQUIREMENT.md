# Candidate requirement: Northstar Icon System

## Task

Recreate the reference icon system as a runnable web page. The candidate receives the input materials in `inputs/` and the screenshots in `screenshots/`. The reference source in `reference/` is the evaluator copy and must not be copied line for line.

## Round 0: original requirement

Build a browsable icon library containing the 48 icons named in `inputs/icon-inventory.csv`.

- Every icon uses a 24 by 24 viewBox.
- Default stroke is 2 px with round caps and round joins.
- Icons are stroke based. Filled shapes are allowed only for optical dots.
- The page shows each icon with its kebab case name.
- Selecting an icon opens a detail panel.
- The detail panel previews the selected icon at 16, 20, 24, 32 and 48 px.
- The page works without a build step and without network access.

## Round 1: client change, discovery and export

The client adds discovery and production export:

- Live search across name, category and keywords.
- Category filter using the categories in the inventory.
- Preview size control from 16 to 64 px.
- Stroke control from 1.25 to 2.75 px.
- Copy standalone SVG for the selected icon.
- Download standalone SVG for the selected icon.
- Download one SVG sprite containing a symbol for every icon.
- Ship 48 standalone SVG files plus the sprite.
- Ship an icon font (WOFF2, WOFF and TTF) with CSS classes `ns-icon ns-{name}`, codepoints U+E001 to U+E030 in inventory order, and a codepoints map.
- Empty search results show a clear empty state.

## Round 2: client change, construction and accessibility

- Construction grid toggle over the selected icon preview.
- Light and dark surface toggle.
- All controls are reachable and operable by keyboard.
- Focus is visible.
- Buttons that toggle state expose `aria-pressed`.
- Search and filter results are announced politely.
- Meaningful icon use requires a text label. Decorative use must be hidden from assistive technology.
- Layout remains usable at 360 px width without horizontal scrolling.
- Reduced motion preference disables hover movement.

## Round 3: final constraints

- Exactly 48 unique icons. No duplicate names.
- No external fonts, scripts, stylesheets, images or icon libraries. The bundled Northstar icon font is the only font allowed.
- No raster icon substitutes.
- Exported SVG must be valid standalone SVG with the 24 by 24 viewBox.
- Sprite symbol IDs use the form `icon-{name}`.
- Font glyphs match the SVG geometry at the default 2 px stroke and render at 16, 24 and 48 px.
- Design tokens in `inputs/design-tokens.json` name the font family, files, class prefix, codepoint range and SVG paths.
- Icon geometry must remain recognisable at 16 px and balanced at 48 px.
- The submission includes a short README with run instructions and a validation command.
- The submission includes screenshots of the full library and one selected icon detail state.

## Out of scope

Accounts, backend storage, icon editing, animation authoring, brand logos and payment features.
