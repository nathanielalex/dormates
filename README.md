# Dormates

**Dormates** is a full-stack student housing and roommate-matching platform that connects university students with off-campus rentals and compatible roommates, while giving property owners a dedicated dashboard to manage listings and group rental applications.

---

## Problem & Solution

Finding off-campus student housing is fragmented: students typically search listing sites alone, coordinate potential roommates across separate group chats, and struggle to align on budget, lease length, and lifestyle habits before applying. Meanwhile, property owners deal with incomplete inquiries and uncoordinated individual messages.

**Dormates** solves this in one workflow:
- **Map-First Property Discovery:** Students browse available rentals on a split list/map view with price, property type, and amenity filters.
- **Compatibility-Ranked Roommate Matching:** Students form or join roommate groups per property, ranked by a cosine-similarity compatibility score across budget, lease duration, smoking, pets, and quiet hours.
- **Unanimous Group Consent:** Group members confirm `applyConsent` before a group application is submitted to the property owner.
- **Real-Time Messaging & Owner Dashboard:** Built-in 1-on-1 Firestore chat connects students and owners, while owners manage listings, photos, and applications from `/owner/dashboard`.

---

## Features

### For Students
- **Authentication & 4-Step Onboarding:** Email/password and Google Sign-In (`/login`, `/register`) leading into a multi-step lifestyle & budget profile setup (`/profile/create`).
- **Housing Search & Details:** Split list/map search (`/housing/search`) with price, type, and amenity filters, plus detailed property pages (`/housing/[id]`) with an embedded map and group CTAs.
- **Roommate Groups & Matching:** Create a group for a property (`/listing/create/[id]`), browse compatibility-ranked groups (`/listing/match/[id]`), review applicants as a group creator (`/listing/roommate/[id]`), and manage group membership and application consent (`/user/tenant`).
- **Applications & Messaging:** Track submitted rental applications (`/user/application`) and chat 1-on-1 in real time (`/chat`).

### For Property Owners
- **Dedicated Owner Portal:** Separate owner authentication and onboarding (`/owner/login`, `/owner/register`, `/owner/profile/create`).
- **Listing Management:** Create, edit, and toggle availability of property listings with photo uploads via Vercel Blob (`/api/image/upload`) and map coordinates (`/owner/dashboard`).
- **Application Review:** Review incoming group applications, inspect details, and accept or reject them with status updates persisted to Firestore.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router, Turbopack), [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) (`strict: true`)
- **Styling & UI:** [Tailwind CSS v4](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) (Radix UI primitives), [Lucide React](https://lucide.dev/), [Framer Motion](https://www.framer.com/motion/), [Sonner](https://sonner.emilkowal.ski/)
- **Backend & Storage:** [Firebase Authentication](https://firebase.google.com/docs/auth), [Cloud Firestore](https://firebase.google.com/docs/firestore) (`firebase` v12 client SDK), [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) (`@vercel/blob`)
- **Maps:** [Leaflet](https://leafletjs.com/) & [react-leaflet](https://react-leaflet.js.org/) (OpenStreetMap tiles)
- **Testing & Tooling:** [Vitest](https://vitest.dev/), ESLint (`next/core-web-vitals`, `next/typescript`)

---

## Architecture & Project Structure

```text
src/
├── app/
│   ├── api/image/upload/route.ts   # Vercel Blob image upload endpoint
│   ├── chat/page.tsx               # Real-time 1-on-1 messaging
│   ├── housing/
│   │   ├── search/page.tsx         # Split list/map property search
│   │   └── [id]/page.tsx           # Property detail & group CTAs
│   ├── listing/
│   │   ├── create/[id]/page.tsx    # Create roommate group for property
│   │   ├── match/[id]/page.tsx     # Compatibility-ranked group matching
│   │   └── roommate/[id]/page.tsx  # Group creator applicant review
│   ├── login/, register/, forgot-password/
│   ├── owner/                      # Owner auth, onboarding & dashboard
│   ├── profile/                    # Profile view/edit & 4-step onboarding
│   └── user/                       # Student dashboard, tenant groups, applications
├── components/
│   ├── chat/                       # ChatSidebar, ChatWindow
│   ├── owner-dashboard/            # OwnerDashboard, listingManager, listingForm, applicationManager
│   ├── ui/                         # shadcn/ui primitives & Navigation bar
│   ├── MapView.tsx                 # Multi-property Leaflet map
│   └── SingleMapView.tsx           # Single-property Leaflet map
├── context/
│   └── AuthContext.tsx             # Firebase Auth + Firestore user profile state
├── firebase/
│   ├── auth.ts                     # Auth helpers (email/password, Google)
│   ├── firebaseConfig.ts           # Firebase client initialization
│   └── services/                   # Firestore data access (users, property, group, application, chat)
├── lib/
│   ├── cosine_sim.ts               # Cosine similarity vector math
│   ├── compatibility.ts            # Roommate group compatibility scoring
│   └── ...                         # Search, image, auth guard, and form helpers
├── types/                          # Domain TypeScript interfaces
└── __tests__/                      # Vitest unit & contract test suites
```

### Roommate Compatibility Algorithm
In `src/lib/cosine_sim.ts` and `src/lib/compatibility.ts`, each student's preferences are represented as a feature vector combining normalized `maxBudget` and `leaseDuration` with binary/exact preference indicators for `smoking`, `pets`, and `quietHours`. A candidate group's compatibility score is computed by averaging `cosineSimilarity` across the group's members, allowing `/listing/match/[id]` to rank groups from best to worst fit.

---

## Local Setup

### Prerequisites
- **Node.js 20+** and **npm**
- A **Firebase project** with **Authentication** (Email/Password and Google providers) and **Cloud Firestore** enabled
- A **Vercel Blob** store token (`BLOB_READ_WRITE_TOKEN`) for property image uploads

### Installation

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/nathanielalex/dormates.git
   cd dormates
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` (or create `.env.local` in the project root) and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```

   Required variables in `.env.local`:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id

   BLOB_READ_WRITE_TOKEN=your_vercel_blob_read_write_token
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server with Turbopack |
| `npm run build` | Create a production build with Turbopack |
| `npm run start` | Start the production server |
| `npm test` | Run the Vitest unit & contract test suite |
| `npm run test:watch` | Run Vitest in watch mode |
| `npx tsc --noEmit` | Run TypeScript type-checking without emitting files |
| `npm run lint` | Run ESLint (`next/core-web-vitals` + `next/typescript`) |

