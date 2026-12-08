# Privacy Policy for FrostOS

**Last Updated:** December 8, 2026

FrostOS ("the Extension") is a local-first, frosted-glass New Tab browser extension. Your privacy is central to its design: FrostOS has **no user accounts, no analytics, no advertising, and no developer-operated backend servers**.

---

## 1. Data Stored Locally on Your Device

All personalization data stays locally inside your browser:

- **Extension Storage (`storage` permission):** Your display name greeting, chosen theme atmosphere (`Obsidian`, `Aurora`, `Frosted`), glass blur level, accent color, clock style, search engine preference, quick launchpad links, notes, and to-do items are saved in your browser's local extension storage (`storage.local`).
- **IndexedDB (`browser-ui-studio-wallpapers`):** Any custom image or video wallpaper you upload is stored strictly locally in your browser's IndexedDB. Wallpapers are never uploaded to any external server.

---

## 2. Browser Permissions & How They Are Used

FrostOS requests only the minimum permissions required for its features:

- **`storage`:** Used to save your workspace preferences, notes, to-dos, and quick links locally and synchronize changes in real time between the FrostOS toolbar popup and New Tab page.
- **`bookmarks`:** Used locally inside your browser to read and filter your existing browser bookmarks when you open the **Bookmarks** panel in the Left-Rail drawer. Your bookmarks are never transmitted off your device.

---

## 3. External Network Requests & Third-Party Services

FrostOS does not collect or transmit personal browsing history or telemetry. Limited external image requests and user-initiated navigations occur only as follows:

- **Site Icons & Favicons:** For common developer and web services, FrostOS renders bundled vector icons directly from the extension package. For custom links or AI shortcut tiles without a bundled icon, FrostOS loads the site icon image via standard `<img>` requests from `cdn.simpleicons.org` (using the site's brand slug) or `https://www.google.com/s2/favicons` (passing only the target website's hostname).
- **Search & Quick Links:** When you submit a search or click a link (such as Google, DuckDuckGo, Brave, GitHub, YouTube, Wikipedia, or an AI assistant in the AI Agents menu), your browser navigates to that third-party website. Those external sites are governed by their own privacy policies.

---

## 4. Remote Code

FrostOS does **not** download or execute any remotely hosted JavaScript or WebAssembly code. All extension logic is packaged inside the extension bundle.

---

## 5. Data Sharing, Retention & Deletion

- FrostOS does **not** sell, rent, or share user data with any third parties.
- Because all settings and wallpapers are stored locally in your browser, you can delete all data at any time by clearing your custom wallpaper in Appearance settings, resetting browser extension data, or uninstalling FrostOS.

---

## 6. Contact

If you have questions about this Privacy Policy or FrostOS, please open an issue on the project repository:
- **Repository:** https://github.com/Hunny-785951/FrostOS-
