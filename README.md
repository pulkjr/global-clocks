# docusaurus-plugin-world-clock

An Omarchy-style world clock for the Docusaurus navbar. It adds a single globe icon that opens a **World Clock** popup with one card per city.

- One card per city with the date, the zone's short name and offset from the visitor (`HST -5h`) and a **Tomorrow**/**Yesterday** label
- A 24-hour track on each card: the lighter part is daylight (a fixed 07:00–18:00), and the sun or moon marks the time now
- "It's 12:33 PM here in New York" header, monospace styling and a 12h/24h toggle
- Custom names for each clock, e.g. `SD-DC1 (San Diego)` for a datacenter
- Visitors can add, rename, reorder and remove cities. Their changes are saved in `localStorage` and synced across tabs.
- Works with light and dark mode (Infima variables), keyboard and screen readers, the mobile sidebar, and SSR
- No network requests and no API keys: everything is computed in the browser with `Intl`

## Requirements

- Docusaurus **3.x** using `@docusaurus/theme-classic` (included in `@docusaurus/preset-classic`, the default template)
- React 18 or 19
- Node.js 20+ (what Docusaurus 3.10 requires)

## Adding it to your Docusaurus site

### 1. Install the package

From npm, once it's published:

```bash
npm install docusaurus-plugin-world-clock
# or: yarn add docusaurus-plugin-world-clock
# or: pnpm add docusaurus-plugin-world-clock
```

To install without the npm registry, see [Installing without the npm registry](#installing-without-the-npm-registry).

### 2. Register the plugin

Add it to `plugins` in `docusaurus.config.ts` (or `docusaurus.config.js`) and list your default cities. Each `timeZone` must be an [IANA time zone name](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones), and `label` can be any text you like:

```ts
// docusaurus.config.ts
import type {Config} from '@docusaurus/types';
import type {Options as WorldClockOptions} from 'docusaurus-plugin-world-clock';

const config: Config = {
  // ...title, url, presets, etc.

  plugins: [
    [
      'docusaurus-plugin-world-clock',
      {
        clocks: [
          {label: 'SD-DC1 (San Diego)', timeZone: 'America/Los_Angeles'},
          {label: 'Chesapeake', timeZone: 'America/New_York'},
          {label: 'London', timeZone: 'Europe/London'},
          {label: 'Tokyo', timeZone: 'Asia/Tokyo'},
        ],
        hour12: true,
      } satisfies WorldClockOptions,
    ],
  ],
};

export default config;
```

In a JavaScript config, leave out the type import and `satisfies`.

### 3. Add the globe to the navbar

Add an item of type `custom-worldClock` to `themeConfig.navbar.items`, wherever you want the globe to appear:

```ts
themeConfig: {
  navbar: {
    items: [
      // ...your existing items
      {type: 'custom-worldClock', position: 'right'},
    ],
  },
},
```

You don't need to swizzle anything: the plugin registers the `custom-worldClock` navbar item type itself.

### 4. Start the site and check

```bash
npm run start
```

The globe appears in the navbar. Click it to open the World Clock. On narrow screens it moves into the sidebar menu as a **World Clock** entry. Run `npm run build` once too: a misspelled time zone makes the build fail with a message naming it.

### 5. (Optional) Fine-tune

- **Read-only clocks:** set `allowUserEdits: false` so every visitor sees exactly your list, with no pencil button or "Add a city".
- **Different title:** `title: 'Team Clocks'`. The globe art sits before the last word.
- **Hide the "It's … here in …" line:** `showLocal: false`.
- **Popup on the left side:** use `position: 'left'` on the navbar item and the popup opens rightwards.
- **Use it outside the navbar,** for example in an MDX page:

  ```mdx
  import WorldClock from '@theme/WorldClock';

  <WorldClock position="left" />
  ```

## Options

| Option           | Type                                   | Default                         | Description                                                                 |
| ---------------- | -------------------------------------- | ------------------------------- | --------------------------------------------------------------------------- |
| `clocks`         | `{label: string; timeZone: string}[]`  | New York, London, Tokyo         | Default clocks. `timeZone` must be an IANA zone; invalid zones fail the build. |
| `hour12`         | `boolean`                              | `false`                         | Default time format. Visitors can switch it in the popup.                   |
| `showLocal`      | `boolean`                              | `true`                          | Show the "It's … here in …" line with the visitor's own time.               |
| `allowUserEdits` | `boolean`                              | `true`                          | Let visitors customize the list. When `false`, everyone sees `clocks`.    |
| `storageKey`     | `string`                               | `docusaurus-world-clock`        | `localStorage` key. Change it to give visitors a fresh start.               |
| `title`          | `string`                               | `World Clock`                   | Popup heading (the globe sits before its last word) and button label.      |

### How visitors' changes are saved

Until a visitor edits their clocks, they keep following the site defaults, so later changes to `clocks` in your config still reach them. After they edit, their own list is saved in their browser and used instead. **Reset to site defaults**, shown while editing or adding, goes back to your list. The 12h/24h choice is saved separately and is kept after a reset. Nothing is sent to a server.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Build error: `No NavbarItem component found for type "custom-worldClock"` | The plugin isn't registered. Check step 2: it belongs in `plugins`, not `themes` or `presets`. |
| Same error, and your site has a swizzled `src/theme/NavbarItem/ComponentTypes` | Your swizzled file replaces the one this plugin provides. Add the type to your file: `import WorldClock from '@theme/WorldClock';` and `'custom-worldClock': WorldClock` in the exported object. |
| Build error: `"…" is not a valid IANA time zone` | Fix the `timeZone` spelling, e.g. `America/Los_Angeles` (underscores, not spaces). |
| After upgrading the plugin, the old version still shows | Run `npx docusaurus clear` and restart. Docusaurus caches compiled theme files. |
| Your config change to `clocks` doesn't show | You've customized the list in this browser. Click the pencil, then **Reset to site defaults**. |

## Installing without the npm registry

**Tarball (good for offline or internal use):**

```bash
# in this repo
npm install
npm pack                        # creates docusaurus-plugin-world-clock-<version>.tgz

# in your Docusaurus site: copy the file in (e.g. to vendor/), commit it, then
npm install ./vendor/docusaurus-plugin-world-clock-0.1.0.tgz
```

`npm ci` on other machines and in CI then installs from that file. The plugin's two dependencies (`@docusaurus/utils-validation` and `clsx`) already come with Docusaurus, so nothing else is downloaded.

**Straight from GitHub:**

```bash
npm install github:pulkjr/global-clocks#v0.1.0
```

npm builds the package on install through its `prepare` script.

Then continue with [step 2](#2-register-the-plugin).

## Development

```bash
npm install     # also builds lib/ via the prepare script
npm run typecheck
npm test        # vitest unit tests
npm run build   # tsc -> lib/
npm pack && node scripts/smoke-test.mjs docusaurus-plugin-world-clock-0.1.0.tgz
                # builds a fresh Docusaurus site with the packed plugin
```

Development needs Node 22.12+ (for vitest and jsdom). The published plugin runs on whatever Node your Docusaurus version supports.

### CI

| Workflow | What it does |
| --- | --- |
| `.github/workflows/ci.yml` | Type check, unit tests and pack on Node 22/24, then builds a fresh Docusaurus site with the packed plugin on Node 20/22/24. |
| `.github/workflows/secret-scan.yml` | Scans the full git history for committed secrets with gitleaks. |
| `.github/workflows/release.yml` | On a `vX.Y.Z` tag that matches `package.json`, tests and publishes to npm with provenance. Needs an `NPM_TOKEN` repository secret. |
| `.github/dependabot.yml` | Weekly update PRs for npm packages and GitHub Actions. |

Also turn on, under **Settings → Code security**: secret scanning with push protection, and CodeQL default setup.
