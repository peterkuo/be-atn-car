# BE Company Car VAA/ATN

Offline calculator for Belgium's company car Benefit-in-Kind (**VAA / Voordeel Alle Aard** in Dutch, **ATN / Avantage de Toute Nature** in French) under Art. 36 §2 WIB 92 for income years **2025 and 2026**.

- **Formula**: `Catalogue Value × Age Coefficient (100% down to 70% at −6%/yr per started month) × 6/7 × CO₂% (4.0% EV floor to 18.0% max)`
- **Official Parameters**:
  - **2026**: Reference CO₂ = `70 g/km` (Petrol/PHEV/LPG/CNG), `58 g/km` (Diesel); Legal minimum = `€1,690/yr`
  - **2025**: Reference CO₂ = `71 g/km` (Petrol/PHEV/LPG/CNG), `59 g/km` (Diesel); Legal minimum = `€1,650/yr`
- **Features**: Integer euro-cent arithmetic, `Date.UTC()` started-month & pro-rata calendar-day calculations, optional personal contribution & fake-hybrid multiplier, 2025 vs 2026 delta comparison, privacy-safe `#` URL sharing, A4 print layout, and 100% local offline execution.
- **Languages (Beta)**: Dutch (`nl`) and English (`en`), falling back to English for unsupported browser locales. Public directory: [webApps](https://peterkuo.github.io/webApps/).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/be-atn-car/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. If you have work in progress, reopen the app after finishing. Both modes can use their last complete copy offline. Clearing site data can remove cached versions.

To keep a version, download its offline HTML before updating. The saved file stays on that version even when connected to the internet. Keep the old file and download a new copy after updating the website.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML**. Open the saved file in a browser with JavaScript enabled. Download it again for updates.

For iPhone and iPad, use Safari’s Share menu and Add to Home Screen. For Android phones and tablets, open Chrome’s menu and choose Install or Add to Home screen. Launch once online to cache the app.

Automatic uses the browser’s primary language or English if unsupported. Choose from 18 languages. Only the language preference is saved locally.

## Version history

Open Help (?) and expand **Version history** while online. The three most recent older releases appear first. Choose **Open** to try a fixed version in a separate tab or **Download** to keep its standalone HTML. Each release has separate preferences. Your current tab and installed version stay in place.

On an authorized release, `node tools/publish.mjs` archives the previous published build and keeps the preview number. Verify the previous deployment first. To backfill a reviewed release, run `node tools/history.mjs <full-commit-id>` with its confirmed Git ID on the history of `origin/main`. Check the resulting `history/index.json`, matching HTML, license and isolated storage. Exclude unsafe versions in `tools/blocked-versions.json` and remove their files and index entries.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Check that origin/main reflects the last push. The first preview uses v001. Changes after a release use its next number. Starting the preview server also prepares the version and offline build. Repeat the preparation command after edits to regenerate the download without advancing the number. An unchanged published checkout keeps its original version.

Open [the preview](http://127.0.0.1:4173/). A different port can be passed as the last argument. After release authorization, use `node tools/publish.mjs` on clean main with the confirmed origin. Fill all 18 localized display names in `tools/directory-names.json` before publishing. Both Chinese entries need Chinese text. The initial test skips an entirely blank map. The publisher always checks the names before archiving or pushing and verifies the preview number against the remote. The publisher uses the sibling webapp-kit and webApps checkouts and authenticated GitHub CLI to verify the public deployment and update the shared directory. Retry the same command after fixing a failed sync. Check the live UI separately.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
