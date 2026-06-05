# SurplusBoard

A web application that connects people with surplus food to people who need it. Donors (restaurants, shops, households) post surplus food listings with descriptions, photos, and pickup locations. Recipients browse listings and claim items for collection. The goal is to reduce food waste at the community level.

Built as an MSc Software Engineering Mini Project.

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS v4
- **Routing:** React Router v6
- **State Management:** React Context (auth) + TanStack Query (server state)
- **Backend:** Firebase (Authentication, Firestore, Storage)
- **Testing:** Vitest + Testing Library (unit), Playwright (E2E)
- **Build Tool:** Vite
- **CI:** GitHub Actions

## Features

- Email/password and Google OAuth authentication
- Create, edit, and delete surplus food listings with image uploads
- Browse listings with keyword search and category filtering
- Claim available listings with transactional double-claim prevention
- Cancel claims and mark items as collected
- User dashboard with "My Listings" and "My Claims" tabs
- Profile management (display name, phone, location)
- Responsive mobile-first design
- Error boundary for graceful error handling

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- A [Firebase](https://firebase.google.com/) project with:
  - **Authentication** enabled (Email/Password and Google sign-in providers)
  - **Cloud Firestore** database created
  - **Cloud Storage** bucket created

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd surplusboard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example env file and fill in your Firebase project credentials:

```bash
cp .env.example .env
```

Edit `.env` with your values from the Firebase Console (Project Settings > General > Your apps > Web app):

```
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

### 4. Set up Firebase security rules

Deploy the Firestore and Storage security rules from the project:

```bash
npm install -g firebase-tools
firebase login
firebase use your-project-id
firebase deploy --only firestore:rules,storage
```

Or manually copy the contents of `firestore.rules` and `storage.rules` into the Firebase Console under Firestore > Rules and Storage > Rules.

### 5. Start the development server

```bash
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests (Vitest) |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:cov` | Run unit tests with coverage report |
| `npm run test:e2e` | Run Playwright E2E tests |
| `npm run firebase:emulators` | Start Firebase emulators for local development |

## Using Firebase Emulators (Optional)

To develop without hitting your production Firebase project, add this to your `.env`:

```
VITE_USE_EMULATORS=true
```

Then start the emulators:

```bash
npm run firebase:emulators
```

The emulator UI will be available at [http://localhost:4000](http://localhost:4000).

## Project Structure

```
surplusboard/
├── src/
│   ├── api/hooks/       # TanStack Query hooks (useListings, useClaims, useUser)
│   ├── components/
│   │   ├── guards/      # AuthGuard for protected routes
│   │   ├── layouts/     # MainLayout, Navbar, Footer
│   │   └── ui/          # Reusable UI components (Button, Input, Card, etc.)
│   ├── contexts/        # AuthContext (Firebase Auth state)
│   ├── hooks/           # Custom hooks (useDebounce, useImageUpload)
│   ├── lib/             # Firebase config, Firestore service, utilities
│   ├── pages/           # Route page components
│   ├── test/            # Test setup, mocks, utilities
│   └── types/           # TypeScript type definitions and enums
├── playwright/          # E2E tests (separate package)
├── firestore.rules      # Firestore security rules
├── storage.rules        # Cloud Storage security rules
└── firebase.json        # Firebase emulator configuration
```

## Deployment

### Deploy to Firebase Hosting

1. **Install Firebase CLI** (if not already installed):

   ```bash
   npm install -g firebase-tools
   ```

2. **Log in and select your project:**

   ```bash
   firebase login
   firebase use your-project-id
   ```

3. **Add hosting configuration** to `firebase.json`:

   ```json
   {
     "hosting": {
       "public": "dist",
       "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
       "rewrites": [
         { "source": "**", "destination": "/index.html" }
       ]
     }
   }
   ```

4. **Build and deploy:**

   ```bash
   npm run build
   firebase deploy --only hosting
   ```

### Deploy to Vercel

1. Push your code to a GitHub repository.
2. Import the project at [vercel.com/new](https://vercel.com/new).
3. Set the **Framework Preset** to `Vite`.
4. Add the `VITE_FIREBASE_*` environment variables in the Vercel project settings.
5. Deploy. Vercel automatically handles SPA routing.

### Deploy to Netlify

1. Push your code to a GitHub repository.
2. Import the project at [app.netlify.com](https://app.netlify.com).
3. Set the **Build command** to `npm run build` and **Publish directory** to `dist`.
4. Add a `public/_redirects` file for SPA routing:
   ```
   /*    /index.html   200
   ```
5. Add the `VITE_FIREBASE_*` environment variables in the Netlify site settings.
6. Deploy.

## License

This project is part of an academic submission and is not licensed for commercial use.
