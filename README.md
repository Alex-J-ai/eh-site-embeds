# The Empowered Heart: website embeds

Small, self-contained scripts that add features Squarespace doesn't have, each placed in a Squarespace **Code block**.
Each draws into its own placeholder and keeps its styles sealed off from the page.

| Embed | Code block |
|---|---|
| Interactive map | `<div data-eh-map data-collection="/map-stations" data-link-pattern="/teachings/{key}"></div>`<br>`<script src="https://cdn.jsdelivr.net/gh/Alex-J-ai/eh-site-embeds@v0.2.0/map/eh-map.js" defer></script>` |
| Book club directory | `<div data-eh-directory data-sheet="PUBLISHED-CSV-ADDRESS" data-form="FORM-ADDRESS"></div>`<br>`<script src="https://cdn.jsdelivr.net/gh/Alex-J-ai/eh-site-embeds@v0.2.0/directory/eh-directory.js" defer></script>` |
| Resource Library filters | `<div data-eh-library data-collection="/resource-library"></div>`<br>`<script src="https://cdn.jsdelivr.net/gh/Alex-J-ai/eh-site-embeds@v0.2.0/library/eh-library.js" defer></script>` |

Each script's header comment lists its options. `directory/setup-form.gs` is the Google Apps Script that creates the
book club form and spreadsheet. `map/map-stations-import.xml` creates the map's "Map stations" collection through
Squarespace's WordPress import. ZIP code centers: U.S. Census Bureau 2024 Gazetteer (public domain).

Map text and illustration © The Empowered Heart; code by GoodMinded.
