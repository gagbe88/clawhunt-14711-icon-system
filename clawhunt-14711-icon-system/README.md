# Northstar Icon System: B1 Visual Coding question package

ClawHunt order 14711. Expert level icon system replication package.

## Contents

- `REQUIREMENT.md`: original requirement and three change rounds given to the candidate.
- `inputs/`: candidate input materials, design tokens and icon inventory.
- `reference/`: runnable interactive reference implementation. Open `reference/index.html` in a browser. No build step or network access is required.
- `icons/`: 48 standalone SVG files plus `northstar-sprite.svg` (48 symbols).
- `font/`: Northstar Icons font in WOFF2, WOFF and TTF, `northstar-icons.css` (`ns-icon ns-{name}` classes) and `codepoints.json` (U+E001 to U+E030).
- `scripts/build-font.py`: rebuilds the font, CSS and codepoints from `reference/icons.js` (needs fontTools and brotli).
- `RUBRIC.md`: yes or no acceptance rubric with pass threshold.
- `LICENSING.md`: authorship, permitted use and third party notes.
- `tests/validate.mjs`: deterministic package validation.
- `screenshots/`: reference screenshots captured from the runnable page.

## Run

Open `reference/index.html`, or serve the folder with any static file server.

## Validate

```bash
node tests/validate.mjs
```

## Reference behaviour

Search by name, category or keyword. Filter by category. Change preview size and stroke. Toggle the construction grid and dark surface. Select any icon to inspect it at 16, 20, 24, 32 and 48 px, see its icon-font glyph and codepoint, copy its standalone SVG, download it, or download the complete SVG sprite.

## Design basis

Material 3 informed the 24 px grid, keyline thinking, touch target guidance and accessibility rules. Every icon path in this package was authored for this order. No Material Symbols, Lucide, Feather or other third party icon paths are included.
