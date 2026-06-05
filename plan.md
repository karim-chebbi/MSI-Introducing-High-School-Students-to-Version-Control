# SurplusBoard - Implementation Plan

## Context

SurplusBoard is a lean MVP web application (MSc Software Engineering Mini Project) that connects people with surplus food to people who need it. Donors (restaurants, shops, households) post surplus food listings with descriptions, photos, and pickup locations. Recipients browse nearby listings and claim items for collection. The goal is to reduce food waste at the community level.

This is a **greenfield project** -- no existing code. The PRD specifies React 18+ with Vite/TypeScript, Firebase (Auth, Firestore, Storage), Tailwind CSS, React Router v6, and React Context + TanStack Query for state management.

---

## Directory Structure

```
surplusboard/
├── .github/workflows/ci.yml
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts
├── vitest.config.ts
├── eslint.config.js
├── firestore.rules
├── storage.rules
├── firebase.json
├── playwright/
│   ├── package.json
│   ├── playwright.config.ts
│   ├── pages/          (Page Object Model files)
│   └── tests/          (E2E test suites)
├── public/
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── api/
    │   ├── queryKeys.ts
    │   └── hooks/      (useListings, useListingMutations, useClaims, useUser)
    ├── components/
    │   ├── guards/     (AuthGuard)
    │   ├── layouts/    (MainLayout, Navbar, Footer)
    │   └── ui/         (Button, Input, Select, Modal, Spinner, Toast, Badge, Card, ImageUpload, EmptyState)
    ├── contexts/       (AuthContext)
    ├── hooks/          (useDebounce, useImageUpload)
    ├── lib/            (firebase, firestore, storage, queryClient, dateUtils)
    ├── pages/          (Home, Login, Register, ListingDetail, CreateListing, EditListing, Dashboard, Profile)
    ├── test/           (setup, mocks, test-utils)
    └── types/          (entities.types, enums.types)
```

---

## Phase 0: Project Scaffolding & Configuration

**Goal:** Set up the project skeleton, toolchain, Firebase emulators, and testing infrastructure.

### Steps
1. **Scaffold Vite + React + TypeScript** -- `npm create vite@latest . -- --template react-ts`
2. **Install dependencies:**
   - Core: `react@18 react-dom@18 react-router-dom@6 firebase @tanstack/react-query tailwindcss@4 @tailwindcss/vite react-hot-toast date-fns`
   - Dev: `@tanstack/react-query-devtools @testing-library/react @testing-library/jest-dom @testing-library/user-event vitest happy-dom eslint typescript-eslint`
3. **Configure `vite.config.ts`** -- React plugin, Tailwind CSS v4 plugin (`@tailwindcss/vite`), `@/` path alias
4. **Configure `vitest.config.ts`** -- `happy-dom` environment, setup file, `@/` alias, v8 coverage
5. **Configure TypeScript paths** -- `@/*` mapped to `src/*`
6. **Create test setup** -- `src/test/setup.ts` (imports `@testing-library/jest-dom`)
7. **Create test utility wrapper** -- `src/test/test-utils.tsx` with `renderWithProviders` that wraps components in QueryClient, BrowserRouter, AuthProvider
8. **Create Firebase config** -- `src/lib/firebase.ts` with emulator auto-connection in dev mode
9. **Create `firebase.json`** -- Emulator ports for Auth (9099), Firestore (8080), Storage (9199), UI (4000)
10. **Create `.env.example`** with `VITE_FIREBASE_*` variable names
11. **Create `firestore.rules`** and `storage.rules`
12. **Configure `.gitignore`** -- node_modules, dist, .env, .firebase, coverage, playwright reports
13. **Add npm scripts** -- dev, build, test, test:watch, test:cov, test:e2e, firebase:emulators, lint
14. **Initialize Playwright** -- Separate package in `playwright/` with Page Object Model structure
15. **Initialize git repository**

### Verification
- `npm run dev` starts Vite at localhost:5173
- `npm run build` succeeds without TypeScript errors
- `npm test` runs Vitest (0 tests OK)
- `npm run firebase:emulators` starts emulators with UI at localhost:4000

---

## Phase 1: Types, Firebase Services & Authentication

**Goal:** Build the type system, Firebase service layer, AuthContext, and login/register pages. Auth is the prerequisite for all protected features.

### Steps
1. **Type definitions** -- `src/types/enums.types.ts` (ListingStatus, FoodCategory enums), `src/types/entities.types.ts` (UserProfile, Listing, CreateListingInput, UpdateListingInput, ListingFilters interfaces)
2. **Firestore service layer** -- `src/lib/firestore.ts` with functions: getUserProfile, createUserProfile, updateUserProfile, getListings, getListingById, createListing, updateListing, deleteListing, claimListing, cancelClaim, markCollected, getUserListings, getUserClaims
3. **Storage service** -- `src/lib/storage.ts` with uploadListingImage function
4. **AuthContext** -- `src/contexts/AuthContext.tsx` using React Context wrapping Firebase Auth (`onAuthStateChanged`, login, register, loginWithGoogle, logout methods)
5. **Query client config** -- `src/lib/queryClient.ts` with sensible defaults (5min stale time, 1 retry)
6. **Query keys factory** -- `src/api/queryKeys.ts` with hierarchical keys for auth, listings, users
7. **AuthGuard** -- `src/components/guards/AuthGuard.tsx` redirecting unauthenticated users to `/login`
8. **Login page** -- `src/pages/Login.tsx` with email/password form + Google OAuth button
9. **Register page** -- `src/pages/Register.tsx` with displayName, email, password fields
10. **Base UI components** -- Button, Input, Spinner, Toast wrappers in `src/components/ui/`
11. **Layout shell** -- MainLayout with `<Outlet />`, Navbar with conditional auth state display
12. **Wire up App.tsx** -- Provider hierarchy (QueryClient > Auth > Router), initial routes

### Testing
- `AuthContext.test.tsx` -- useAuth throws outside provider, loading state, user/no-user flows
- `AuthGuard.test.tsx` -- Redirect when unauthenticated, render children when authenticated
- `Login.test.tsx` -- Form renders, validation errors, submit calls login
- `Register.test.tsx` -- Form renders, validation, submit creates user
- `Navbar.test.tsx` -- Conditional login/logout button display
- Firebase mock file (`src/test/mocks/firebase.ts`) -- Mock firebase/auth and firebase/firestore modules

### Verification
- Registration creates Firebase Auth user + Firestore `users/{uid}` document
- Login with email/password works; Google OAuth opens popup
- Navbar shows display name and logout after login
- Guarded routes redirect to `/login` when unauthenticated
- All unit tests pass

---

## Phase 2: Food Listings -- Create, Read, Browse

**Goal:** Implement listing CRUD, the browse/home page with grid, category filters, and keyword search.

### Steps
1. **TanStack Query hooks** -- `src/api/hooks/useListings.ts` (useListings with filters, useListing by ID), `src/api/hooks/useListingMutations.ts` (useCreateListing, useUpdateListing, useDeleteListing with cache invalidation)
2. **UI components** -- Card, Badge, Select, ImageUpload, EmptyState in `src/components/ui/`
3. **useDebounce hook** -- `src/hooks/useDebounce.ts` for search input
4. **Home/Browse page** -- `src/pages/Home.tsx` with search bar (debounced), category filter dropdown, responsive grid (1/2/3 columns), listing cards (thumbnail, title, category badge, address, expiry), sorted newest-first, loading/empty states
5. **Listing Detail page** -- `src/pages/ListingDetail.tsx` at `/listings/:id` with full image, all fields, status badge, creator name, conditional Edit/Delete buttons for owner
6. **Create Listing page** -- `src/pages/CreateListing.tsx` at `/listings/new` (protected) with form fields (title, description, category, pickup address, expiry date, image upload), client-side validation, toast on success
7. **Edit Listing page** -- `src/pages/EditListing.tsx` at `/listings/:id/edit` (protected + owner check) with pre-populated form
8. **Wire up new routes** in App.tsx

### Testing
- `useListings.test.ts` -- Mock Firestore, verify data shape and filter passthrough
- `Home.test.tsx` -- Grid renders cards, category filter updates query, search debounces, empty/loading states
- `CreateListing.test.tsx` -- Validation (empty title, past expiry), successful submission navigates
- `ListingDetail.test.tsx` -- Renders data, Edit button owner-only, Claim button auth-only
- `ImageUpload.test.tsx` -- File selection, preview display
- `firestore.integration.test.ts` -- Against Firebase Emulators: create, read, update, delete, filter by category

### Verification
- Unauthenticated users browse listings
- Category filter and search narrow results
- Authenticated user creates a listing with image; it appears in feed
- Owner can edit/delete their listing; non-owners cannot
- All tests pass

---

## Phase 3: Claiming Workflow

**Goal:** Implement Available -> Claimed -> Collected lifecycle with transactions, cancel claim, and visibility controls.

### Steps
1. **Claim hooks** -- `src/api/hooks/useClaims.ts` (useClaimListing, useCancelClaim, useMarkCollected with cache invalidation)
2. **Firestore transaction for claiming** -- `claimListing` in `src/lib/firestore.ts` uses `runTransaction` to atomically check status is "available" before claiming (prevents race conditions)
3. **Update ListingDetail page** with interactive buttons:
   - Available + authenticated + not owner: "Claim This Food" button
   - Claimed + user is claimer: "Cancel Claim" + "Mark Collected" buttons
   - Claimed + user is donor: claimer name + "Mark Collected" button
   - Collected: "Collected" badge, no actions
   - Unauthenticated: "Sign in to claim" link
4. **Browse feed visibility** -- Filter `getListings` to return only `status === 'available'` by default
5. **Refine Firestore security rules** -- Allow claiming (available->claimed), canceling (claimer only), marking collected (claimer or owner)

### Testing
- `useClaims.test.ts` -- Mutation calls correct function, cache invalidation
- `ListingDetail.test.tsx` (extended) -- Claim button visibility for all user/status combos
- `claiming.integration.test.ts` -- Against emulators: claim, double-claim fails, cancel, mark collected, browse hides claimed
- **Firestore rules tests** using `@firebase/rules-unit-testing` -- Unauthenticated cannot claim, claimer can cancel, non-claimer cannot cancel, owner cannot claim own listing

### Verification
- Authenticated user claims available listing
- Claimed listings disappear from browse feed
- Two users cannot simultaneously claim same listing
- Cancel returns listing to "available"
- Mark collected transitions to final state
- Security rules enforce all access patterns
- All tests pass

---

## Phase 4: User Dashboard & Profile

**Goal:** Implement donor/recipient dashboard and profile management.

### Steps
1. **User query hooks** -- `src/api/hooks/useUser.ts` (useMyListings, useMyClaimsQuery, useUserProfile, useUpdateProfile)
2. **Dashboard page** -- `src/pages/Dashboard.tsx` at `/dashboard` (protected):
   - Two tabs: "My Listings" (donor view) and "My Claims" (recipient view)
   - Each listing card with status badge and quick actions (Edit, Delete, Cancel Claim, Mark Collected)
   - Summary stats at top (total posted, claimed, collected)
   - Empty states per tab
3. **Profile page** -- `src/pages/Profile.tsx` at `/profile` (protected):
   - Display/edit displayName, phone, location (email read-only)
   - Submit calls useUpdateProfile, toast on success
4. **Date utilities** -- `src/lib/dateUtils.ts` (formatTimestamp, formatRelative, isExpired using date-fns)
5. **Client-side expiry display** -- Check `expiryDate` on render, show "Expired" badge (no write-on-read for MVP)
6. **Wire up routes** in App.tsx

### Testing
- `Dashboard.test.tsx` -- My Listings tab renders user's listings, My Claims tab renders claimed listings, empty states, quick actions trigger mutations
- `Profile.test.tsx` -- Form pre-fills, validation, submit calls mutation
- `useUser.test.ts` -- Correct user ID, enabled flag
- `dateUtils.test.ts` -- formatTimestamp, formatRelative, isExpired with various inputs

### Verification
- Dashboard shows user's listings and claims in respective tabs
- Quick actions work from dashboard cards
- Profile page displays and updates user data
- Expired listings show visual badge
- All tests pass

---

## Phase 5: Polish, E2E Tests & CI

**Goal:** Responsive design polish, comprehensive Playwright E2E tests, and GitHub Actions CI.

### Steps
1. **Responsive design polish:**
   - Mobile-first layouts (hamburger nav, single-column grids)
   - Consistent spacing, green sustainability color theme
   - Accessibility: ARIA labels, focus indicators, keyboard navigation
2. **Error handling:**
   - Global ErrorBoundary component
   - Network error states with retry buttons (TanStack Query)
   - 404 page for invalid listing IDs
   - User-friendly Firebase Auth error messages
3. **Playwright E2E tests** (Page Object Model pattern):
   - Page objects: `LoginPage`, `RegisterPage`, `BrowsePage`, `ListingDetailPage`, `CreateListingPage`, `DashboardPage`
   - `auth.spec.ts` -- Register, login, invalid credentials, protected route redirect
   - `browse.spec.ts` -- Page loads listings, filter by category, search, navigate to detail
   - `listings.spec.ts` -- Create listing, appears in feed, edit, delete, owner-only access
   - `claiming.spec.ts` -- Claim, cancel, mark collected
   - `dashboard.spec.ts` -- My Listings/Claims tabs, quick actions
   - Global setup seeds test data via Firebase Emulators
4. **GitHub Actions CI pipeline** (`.github/workflows/ci.yml`):
   - `lint-and-test` job: checkout, install, lint, type-check, build, unit tests
   - `e2e` job (depends on lint-and-test): install Firebase CLI, install Playwright browsers, run E2E via `firebase emulators:exec`
   - Upload Playwright report as artifact

### Verification
- Responsive layouts work at 375px, 768px, 1280px viewports
- Error boundary catches and displays fallback UI
- All Playwright E2E tests pass against Firebase Emulators
- CI pipeline passes on push to main
- `npm run build` produces optimized production bundle

---

## Testing Strategy Summary

| Test Type | Tool | Scope | When Run |
|-----------|------|-------|----------|
| Unit tests | Vitest + React Testing Library | Individual components, hooks, utilities | `npm test` (every phase) |
| Integration tests | Vitest + Firebase Emulators | Firestore operations, claiming transactions | `npm test` (Phase 2+) |
| Security rules tests | `@firebase/rules-unit-testing` | Firestore access control enforcement | `npm test` (Phase 3) |
| E2E tests | Playwright + Firebase Emulators | Full user journeys across pages | `npm run test:e2e` (Phase 5) |
| CI pipeline | GitHub Actions | Lint, type-check, build, unit, E2E | On push/PR to main |

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| React Context for auth (not Zustand/Redux) | PRD specifies "React Context + React Query"; auth state changes infrequently |
| Firestore transactions for claims | Prevents double-claiming race conditions -- most critical data integrity concern |
| Firebase Emulators for all dev/testing | No tests hit production Firebase; deterministic, fast, free |
| Separate Playwright package | Isolates E2E dependencies from main app bundle |
| Query key factory pattern | Enables surgical cache invalidation (e.g., only affected listing queries) |
| Client-side expiry display | Simpler than write-on-read for MVP; Cloud Function recommended for production |

---

## Critical Files

| File | Purpose |
|------|---------|
| `src/lib/firebase.ts` | Firebase initialization + emulator connection |
| `src/lib/firestore.ts` | All Firestore CRUD operations + claiming transactions |
| `src/contexts/AuthContext.tsx` | Auth state management (gates all protected features) |
| `src/api/queryKeys.ts` | Query key factory for cache management |
| `src/App.tsx` | Route definitions, provider hierarchy, layout |
| `firestore.rules` | Server-side access control enforcement |
