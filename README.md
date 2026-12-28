# EmoCAT Analytics — modular frontend architecture

EmoCAT Analytics is a single-page application for teachers and researchers who run **emotion-aware computerized adaptive tests (CAT)** for school students. It manages the test item bank with its **Item Response Theory (3PL)** parameters, and shows assessment analytics: ability estimates θ, test length, and students' emotional state before and after the test.

The project is Assignment 1, *Design and implementation of a modular frontend application architecture*. Its domain comes from the master's thesis "An emotion-aware adaptive assessment model based on IRT and AI for school students". All data in the demo is **synthetic** and is served by a mock API in the browser.

![Architecture](docs/architecture.png)

Sequence of an optimistic item move: [docs/move-item-sequence.png](docs/move-item-sequence.png).

## Screenshots

| Dashboard | Item bank with IRT curves |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Item bank](docs/screenshots/item-bank-curves.png) |
| **Optimistic update rolled back by the server** | **Notification raised by another feature** |
| ![Rollback](docs/screenshots/optimistic-rollback.png) | ![Notifications](docs/screenshots/notifications-bell.png) |
| **Dark theme** | **Error state with retry** |
| ![Dark dashboard](docs/screenshots/dashboard-dark.png) | ![Error state](docs/screenshots/error-state.png) |
| **Admin: users, roles and classes** | |
| ![Admin](docs/screenshots/admin.png) | |

## Features

| Feature | What it does | Shows |
| --- | --- | --- |
| `auth` | Sign in, session restore, protected routes, profile editing | Container/Presenter, route guard, token storage via DI |
| `item-bank` | Subjects and items on a lifecycle board (Draft → Pilot → Active → Retired), filters, new drafts, IRT curves P(θ) and I(θ) | Optimistic updates with rollback, memoised selectors, request cancellation |
| `dashboard` | KPIs, distribution of θ, emotional state before and after the test, class table, weekly sessions | Data visualisation (Recharts), stale-while-revalidate refresh |
| `response-log` | 5,000 test answers with search, filters, sorting, flags and item fit | Virtualised table, memoised calculations, a lazily loaded chart |
| `students` | Search students, filter by class and level, open one student's results; wellbeing for the psychologist | Nested routes, filters in the address, cancellable search, access by permission |
| `notifications` | Bell with unread count in the header, dropdown, inbox page, polling | A component that reacts to other features without importing them |
| `settings` | Theme, notification preferences, mock API latency and failure rate | Persisted preferences, demo controls for loading and error states |
| `admin` | Users (search, roles, activation, invitations) and class–teacher assignment, for administrators only | Server-side search and paging, pessimistic updates, role-based route guard |

## Quick start

Requirements: Node.js 20 or newer, npm 10 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
```

Sign in with one of the demo accounts below, password **demo1234**.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server with the mock API (MSW) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build (still uses the mock API) |
| `npm test` | Run all unit, integration and architecture tests (Vitest) |
| `npm run lint` | ESLint, including the architectural import rules |
| `npm run format` | Prettier |

### Using a real backend

Copy `.env.example` to `.env.local` and set `VITE_API_URL=https://your-api`. When the variable is set, the mock API is not started and all requests go to `${VITE_API_URL}/api/*`. The endpoint list is in [`src/mocks/handlers.js`](src/mocks/handlers.js).

### Demo tips

- **Loading states:** Settings → Mock API → Response delay (for example 2000 ms).
- **Error states:** Settings → Mock API → Failure rate 100%, then open any page and press *Try again* after lowering it. The failure rate is never restored after a reload, so the app always starts from a working API.
- **Optimistic update with rollback:** as the manager, in *Item bank → Mathematics*, move "Probability of a sum of 7 with two dice" (140 responses) to *Active*. The card moves at once, the server rejects it (an item needs at least 200 pilot responses), and the card returns to *Pilot* with an explanation.
- **Cross-feature communication:** move "Slope of the line through (1, 2) and (4, 11)" (230 responses) to *Active*. The bell count rises and the dashboard reloads its numbers on the next visit, although neither feature imports the item bank.

## Project structure

```
src/
├── main.jsx                 Entry: starts the mock API, builds the app, renders it
├── app/                     Composition root: the only place that knows all features
│   ├── createApp.js         Builds the services (DI container), then the store
│   ├── services.js          AppServices = every feature's *Deps typedef combined (JSDoc)
│   ├── store.js             combineSlices(...), listener middleware, reset on sign-out
│   ├── listeners.js         Cross-feature rules: "when A does X, B does Y"
│   ├── router.jsx           Routes; each feature page is lazy-loaded into its own chunk
│   ├── persistence.js       Settings ↔ localStorage
│   ├── App.jsx              Providers: Redux store + shared services context
│   └── layout/              App shell (navigation, header), theme sync, 404
├── features/                Independent vertical slices
│   └── <feature>/
│       ├── api/             Data-access contract (JSDoc) + HTTP implementation
│       ├── model/           Types, Redux slice, thunks, selectors, pure domain logic
│       ├── ui/              Containers (connected) and presenters (props only)
│       └── index.js         Public API — the only file other layers may import
├── shared/                  No business logic, no knowledge of features
│   ├── api/                 HttpClient, ApiError, TokenStorage
│   ├── lib/                 AsyncState, typed dispatch, dates, DI context (Clock, Logger)
│   ├── hooks/               useDebouncedValue, useInterval, useOnClickOutside, useDocumentTitle
│   ├── ui/                  AsyncView, Button, Card, Badge, fields, page header, theme.css
│   └── config/              Environment variables
├── mocks/                   MSW handlers, synthetic seeded data (dev and tests only)
└── test/                    Test setup, app render helper, integration and architecture tests
```

### Dependency rules

1. `shared/` imports nothing from `features/`, `app/` or `mocks/`.
2. A feature imports only `shared/` and its own folder, never another feature or `app/`.
3. `app/` imports a feature only through its `index.js`.

These rules are enforced twice: by ESLint (`no-restricted-imports` per folder, see `eslint.config.js`) and by `src/test/architecture.test.js`, which scans every import and fails the test run on a violation.

## Key design decisions

- **Feature-based structure** instead of folders by technical type (`components/`, `services/`). Everything about one capability lives together and can be developed, tested or removed on its own.
- **Container/Presenter.** Containers (`*Page`, `*Container`, `NotificationBell`) talk to the store. Presenters (`ItemCard`, `KpiCards`, `LoginForm`, charts) receive props and render. Presenters can be reused and tested without Redux.
- **Redux Toolkit for global state.** There is one slice per feature, registered with `combineSlices`. Every async operation has an explicit `idle → loading → succeeded | failed` status, and `AsyncView` renders those states the same way everywhere.
- **Dependency injection without a framework.** Each feature declares the services it needs as a JSDoc typedef (`ItemBankDeps`, `AuthDeps`, …). `createApp()` builds concrete implementations and passes them to every thunk as the `extra` argument. Cross-cutting UI services (`Clock`, `Logger`) arrive through React Context. Tests swap in fakes without mocking modules.
- **Cross-feature communication through the store.** `listeners.js` (RTK listener middleware) turns one feature's events into another feature's actions. The item bank does not know that the dashboard or notifications exist.
- **Privacy by design.** The dashboard shows emotional data only as class-level aggregates.

## Testing

```
Test Files  19 passed
     Tests  105 passed
```

| Level | Files | Covers |
| --- | --- | --- |
| Unit | `irt.test.js`, `itemBankSlice.test.js`, `dashboardSlice.test.js`, `responseStats.test.js`, `lazyPage.test.jsx`, `adminSlice.test.js`, `httpClient.test.js`, `persistence.test.js` | 3PL formulas, optimistic update and rollback, pessimistic update, late responses, stale analytics, error mapping |
| Store | `listeners.test.js` | Cross-feature rules with fully faked services (DI) |
| Integration | `test/integration/*.test.jsx` | Real app and store against the MSW mock API: sign-in, dashboard loading/error/retry, item bank flows, admin search/roles/invites and access by role |
| Architecture | `test/architecture.test.js` | Dependency rules between layers |

## Roles and access

| Permission | Teacher (regular user) | Manager | Psychologist | Administrator |
| --- | --- | --- | --- | --- |
| Demo account | teacher@emocat.dev | manager@emocat.dev | madina.seitova@emocat.dev | admin@emocat.dev |
| `students:view` | own classes | all | all | all |
| `students:wellbeing` | – | – | yes | – |
| `items:draft` | yes | yes | – | yes |
| `items:manage` | – | yes | – | yes |
| `responses:view` | – | yes | – | yes |
| `users:manage` | – | – | – | yes |

The interface asks for permissions, never for roles (`features/auth/model/permissions.js`). `RequirePermission` guards routes, `useCan()` hides actions, and the mock server checks every request again with a table of its own. `test/permissions.test.js` calls the server as every role and compares the two tables.

![Routes, layouts and guards](docs/access/routes.png)

## Performance

The response log was built twice for assignment 2: the tag `a2-initial` is a plain version that renders all 5,000 rows, `a2-optimized` is the same page after profiling. Each technique is a commit of its own between the two tags.

![Waiting time after each step](docs/performance/steps.png)

| Median of 3 runs, production build | Initial | Optimized | Change |
| --- | --- | --- | --- |
| Open the page | 2,048 ms | 115 ms | −94% |
| Sort by a column | 1,225 ms | 16 ms | −99% |
| Flag one row | 432 ms | 14 ms | −97% |
| Type one character in the search | 398 ms | 8 ms | −98% |
| DOM elements | 80,136 | 470 | −99% |
| JavaScript downloaded for the sign-in page | 370 kB | 236 kB | −36% |

Measured on a Ryzen 5 5600H in Chrome 159. To repeat it (Chrome must be installed; raw results are in `perf/results`):

```bash
npm run build && npm run build:profiling
node perf/interactions.mjs my-run      # waiting times, React render times, DOM and memory
node perf/load.mjs my-run              # first load on a slow connection and CPU
npm run analyze                        # dist-analyze/treemap.html: what is in every bundle
```

`dist-profiling` is a production build that React DevTools can profile.

## Design

One ocean accent (deep sea blue-teal) on cool neutrals, with sea green, sand and coral for status. Text is set in Onest, page titles and big numbers in Roboto Flex Black. Pages are not stacks of cards: sections lie on the page, split by hairlines, under a top app bar. Every colour is a CSS variable in `src/shared/ui/theme.css`, so the dark theme and the charts follow the same tokens.

## Tech stack

React 19 with JavaScript (ES2022, JSX) and JSDoc contracts, Vite 7, Redux Toolkit 2, React Router 7, Recharts 3, MSW 2, Vitest 3 with Testing Library, ESLint 9, Prettier 3.
