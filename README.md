# WildDex Sync

WildDex Sync is a simple web app that pulls your iNaturalist observations and turns them into a personal wildlife dex. Enter your iNaturalist username or profile link, press Sync, and the app fetches every observation you've logged. It then sorts them into a searchable species log, matches them against a fixed list of local animals, and shows which ones you've found.

The app has four tabs:

- **Species log** — a searchable, filterable table of every taxon you've synced, with observation counts, quality grade, and first-seen date.
- **Dex** — a grid of Harrisonburg-area animals. Each one stays locked until it shows up in your synced data, then it lights up with a rarity label and a verification status.
- **Leaderboard** — a local ranking of users by XP, based on the rarity and verification grade of the dex species they've found.
- **Fun fact** — one animal per day, shown as a click-to-flip card with a single fact about it.

If the iNaturalist API is blocked or rate-limited, you can import an official iNaturalist CSV export instead and get the same result. You can also download a compact JSON file of your sync to use on a shared WildDex page.

Everything runs in the browser. There is no backend, no login, and no API key. Your data is stored only in your own browser's local storage. To use it, open `index.html` through a local server (like `python -m http.server`) or host the folder on any static site service.
