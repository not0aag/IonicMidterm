# Item Studio

Item Studio is a modern Ionic Angular collection app. It started as the `not0aag/IonicMidterm` learning project — a child component that emitted static data, a parent list, a two-way bound message, and a detail page fed by query params — and keeps that same domain while turning it into a persistent, mobile-first product.

The original three sample records (`Item One`, `Item Two`, `Item Three`) still seed the collection. The “Get Data” action is now an explicit refresh, the message field still attaches text when you open an item, and list-to-detail navigation now uses stable `/items/:id` routes.

## Features

- Automatic load of the collection, plus pull-to-refresh and an explicit Refresh action
- Create, edit, duplicate, and delete items, with confirmation and undo
- Search, sort (name, newest, recently updated), category/tag filters, and list/grid views
- Favorites tab and swipe actions
- Item detail pages that survive refresh
- Per-item notes thread, including the original message composer
- Light / Dark / System theme, persisted with sort and view preferences
- JSON export, import, and reset to sample data
- Legacy `/page1?item=...` links still resolve
- Accessible labels, 44px touch targets, and keyboard focus states

## Screenshots

Capture these after `npm start`:

1. Items list on a phone-sized viewport
2. Item details with notes
3. Favorites
4. Settings in dark mode

## Architecture

```
src/app/
  models/          Item, Note, settings types
  data/            Seed collection, including the original midterm items
  services/        Storage, item store, settings, theme, haptics
  utils/           Query, validation, legacy query-param parsing
  components/      Loader, cards, collection, form modal, empty state
  pages/           Items, Favorites, Settings, Item Details, legacy Page1
  tabs/            Bottom navigation
```

The app stays NgModule-based to match the original Ionic Angular starter.

### Original learning concepts

| Midterm concept | Item Studio equivalent |
| --- | --- |
| `C1Component` `@Output() dataEvent` | `ItemLoaderComponent` emits the current collection after Refresh |
| `DataService.getData()` | `DataService` reads the live store snapshot |
| `[(ngModel)]="userMessage"` | Message field on Items; the text is saved as a note when you open an item |
| `/page1?item={json}&message=` | Redirects to `/items/:id` and preserves the message as a note |

## State and persistence

`ItemStoreService` holds the collection in a `BehaviorSubject` and writes through `StorageService`.

- Primary persistence: `@capacitor/preferences`
- Fallback: `localStorage`
- Schema version key: `item-studio.schema-version`
- Items key: `item-studio.items`
- Settings key: `item-studio.settings`

On first launch, or if stored JSON cannot be read, the store migrates to the seed collection. Older `{ id, name, description }` records are upgraded with tags, notes, favorite flags, and timestamps.

Settings persist theme, default sort, and view mode independently of the item list.

## Routing

| Path | Screen |
| --- | --- |
| `/` | Redirects to `/tabs/items` |
| `/tabs/items` | Collection |
| `/tabs/favorites` | Favorited items |
| `/tabs/settings` | Theme, sort, view, data tools |
| `/tabs/tab1` | Redirects to `/tabs/items` |
| `/items/:id` | Item details |
| `/page1?item=...&message=...` | Legacy midterm URL, then redirect |

## Setup

Requirements: Node 22 and npm.

```bash
npm ci
npm start
```

Then open `http://localhost:4200`.

### Production build

```bash
npm run build
```

Output is written to `www/`.

### Tests

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

CI uses:

```bash
npm run test:ci
```

### Lint and typecheck

```bash
npm run lint
npm run typecheck
```

## Capacitor

The web app runs in the browser. Native shells can be added with Capacitor 7:

```bash
npm run build
npx cap add ios
npx cap add android
npx cap sync
```

Preferences, haptics, and share use Capacitor plugins when a native runtime is present and fall back cleanly on the web.

## Changelog from the midterm version

- Replaced placeholder `Tab 1` / `Page1` / `c1` naming with Items, Favorites, Settings, and Item Details
- Evolved `MidtermData` into `Item` with category, tags, favorite, notes, and timestamps
- Loaded data on start instead of hiding the list behind Get Data
- Replaced JSON query-param navigation with `/items/:id`
- Added CRUD, search, sort, filters, swipe actions, and persistence
- Added dark/light/system theming and a settings screen
- Removed unused `explore-container` starter UI and debug logging
- Added unit/component tests, GitHub Actions CI, and this README
