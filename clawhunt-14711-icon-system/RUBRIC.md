# Acceptance rubric

Score each item yes or no. Pass requires at least 40 yes answers and yes on items 1, 2, 4, 9, 25, 28, 33, 36, 41 and 42.

| # | Check | Yes/No |
|---|---|---|
| 1 | Page opens from a local file or static server with no build step |  |
| 2 | Exactly 48 icons are rendered |  |
| 3 | All 48 icon names are unique |  |
| 4 | Every rendered icon uses viewBox 0 0 24 24 |  |
| 5 | Default stroke width is 2 |  |
| 6 | Stroke caps are round |  |
| 7 | Stroke joins are round |  |
| 8 | No raster image is used as an icon |  |
| 9 | No external network resource is requested |  |
| 10 | Each icon card shows the correct kebab case name |  |
| 11 | Search matches icon names |  |
| 12 | Search matches categories |  |
| 13 | Search matches keywords |  |
| 14 | Category filter shows only the selected category |  |
| 15 | Clearing search and filter restores all 48 icons |  |
| 16 | Empty results show a visible empty state |  |
| 17 | Preview size control changes card icon size |  |
| 18 | Stroke control changes rendered stroke width |  |
| 19 | Selecting an icon updates the detail panel |  |
| 20 | Detail panel shows 16 px preview |  |
| 21 | Detail panel shows 20 px preview |  |
| 22 | Detail panel shows 24 px preview |  |
| 23 | Detail panel shows 32 px preview |  |
| 24 | Detail panel shows 48 px preview |  |
| 25 | Copy SVG writes standalone SVG to the clipboard |  |
| 26 | Download SVG saves the selected icon |  |
| 27 | Downloaded SVG opens as a valid image |  |
| 28 | Sprite download contains 48 symbols |  |
| 29 | Sprite symbol IDs use icon-{name} |  |
| 30 | Construction grid toggle visibly changes the preview |  |
| 31 | Dark surface toggle changes page colours |  |
| 32 | Toggle buttons expose aria-pressed correctly |  |
| 33 | All controls are keyboard reachable |  |
| 34 | Focus indicator is visible |  |
| 35 | Search result region uses polite live announcement |  |
| 36 | Layout has no horizontal scroll at 360 px |  |
| 37 | Reduced motion disables hover movement |  |
| 38 | Icons remain recognisable at 16 px |  |
| 39 | Icons remain optically balanced at 48 px |  |
| 40 | README includes run and validation instructions |  |
| 41 | Exactly 48 standalone SVG files plus one 48-symbol sprite are shipped |  |
| 42 | Icon font WOFF2, WOFF and TTF each contain 48 glyphs U+E001 to U+E030 |  |
| 43 | Font CSS classes ns-icon ns-{name} render every icon matching its SVG |  |
| 44 | Design tokens name font family, files, class prefix, codepoint range and SVG paths |  |

## Evidence required

Evaluator records the browser, viewport, validation command output, one full library screenshot, one detail screenshot, one downloaded SVG, the sprite file, the three font files and the codepoints map.
