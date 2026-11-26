# PawsLK — Pet Boarding, Daycare & Care Tracking Platform

A platform connecting pet owners with trusted pet boarding facilities, daycare
centres, pet homes and individual caregivers — with transparent, timestamped
care tracking as the core differentiator (not just a booking directory).

> Working requirements doc: see `/docs/requirements.pdf` (or wherever the
> "Pet Care Platform — Requirements and Release Plan" PDF is stored in this repo).

---

## 1. Build approach

**Web first, then Flutter.** One Next.js web app serves all three roles
(owner, provider, admin) with role-based routing and a shared component
library. The backend is built as an independent API from day one, so the
Flutter app — built later — is "just another client," not a rewrite.

```
Phase 1  →  Backend API + Web app (owner + provider + admin, one codebase)
Phase 2  →  Flutter app (provider field logging, then owner app)
```

---

## 2. Tech stack

| Layer | Choice | Notes |
|---|---|---|
| Web frontend | **Next.js + TypeScript + Tailwind** | Role-based routing in one app; owner, provider and admin share one login and component set |
| Backend API | **Node.js + NestJS (TypeScript)** | Kept as an independent service — no business logic lives inside Next.js API routes/server actions |
| Database | **PostgreSQL** | Relational model fits school/provider/pet/booking hierarchy and multi-tenant isolation requirements |
| File/photo storage | **S3-compatible storage** (or Supabase Storage) | Needed from Release 1 for daily-log photo uploads |
| Mobile (Phase 2) | **Flutter** | Single codebase for iOS + Android; consumes the same API as the web app |
| Shared types | **OpenAPI-generated types/DTOs** in a `packages/shared` module | Generate Dart models from the same schema later — no hand-translated types |
| Notifications | Layered: **Email → Web Push → SMS** now, **FCM/APNs** added as a channel once Flutter ships | See Section 5 |

---

## 3. Suggested repo structure (monorepo)

```
pawsLK/
├── apps/
│   ├── web/              # Next.js app — owner, provider & admin routes
│   │   └── app/
│   │       ├── (owner)/
│   │       ├── (provider)/
│   │       └── (admin)/
│   └── api/               # NestJS backend — auth, bookings, pets, logs, notifications
├── packages/
│   └── shared/            # Shared TypeScript types/DTOs (OpenAPI-generated)
├── docs/
│   └── requirements.pdf   # Original requirements & release plan
└── README.md
```

A future `apps/mobile/` (Flutter) will consume `apps/api` the same way `apps/web` does.

---

## 4. Release plan

Only **Must have** features ship in Release 1. Everything else is intentionally deferred.

| Priority | Features |
|---|---|
| **Must have** | Owner & provider accounts, pet profiles, provider listings, availability, booking requests & confirmation |
| **Must have** | Feeding, medication, walks and sleep logs |
| **Must have** | Timestamped updates, photo uploads and owner notifications |
| **Must have** | Daily summary, missed-task alerts and booking history |
| Next | Online payments, ratings, recurring bookings, provider staff management |
| Later | Live video, GPS tracking, wearable integrations, AI-based summaries |

### Additions pulled into Release 1 (not in the original priority table, but foundational)

- Role-based access control, secure storage of medical/personal data, basic provider verification, photo/video consent, ToS acceptance
- Toilet/hygiene & general wellbeing fields folded into the daily log
- Manual/offline payment record (price + paid/unpaid status) ahead of Release 2's online payments
- Basic in-app messaging between owner and caregiver
- Minimal admin console (approve/reject providers, suspend accounts, view flagged incidents)
- Push/notification infrastructure (device + preference storage) as explicit backend scope
- Offline-tolerant logging for caregivers with patchy connectivity
- Lightweight incident record on the booking (ahead of full dispute/ratings in Release 2)
- Data export/retention & deletion controls
- Provider cancellation-policy configuration

Full detail and reasoning for each: see `docs/requirements.pdf`, Section 6.

---

## 5. Notification strategy (web-first gap)

No native push exists until the Flutter app ships, so Release 1 uses a
channel-agnostic notification layer in the backend:

- **Email** — always-available baseline, every notification type
- **Web Push** — where the browser supports it (strong on Chrome/Android, limited on iOS Safari)
- **SMS** — reserved for time-sensitive alerts (missed task, pickup-ready)

The backend should pick a channel per notification type/user preference,
so adding FCM/APNs later is a new channel, not a rewrite.

---

## 6. Build order (Release 1)

1. Auth + accounts (owner, provider, admin roles)
2. Pet profiles, provider listings, availability
3. Booking request → confirmation flow
4. Daily activity logging (feeding / medication / walks / sleep) — **design these screens mobile-first**, even on web, since caregivers will use them on a phone browser
5. Owner-side live booking status + daily summary
6. Notifications (email / web-push / SMS layer)
7. Missed-task alerts + booking history

---

## 7. Key user flows

- **Booking journey:** Search & compare → Request booking → Provider confirms → Share pet profile → Check-in
- **Daily care loop** (repeats per activity): Caregiver logs activity → Timestamped & saved → Owner notified → Owner views update

Diagrams for both flows, plus the system architecture diagram, are in `docs/requirements.pdf`.

---

## 8. Local development setup

> The repo currently has `web/` and `api/` side by side (not yet the `apps/` monorepo layout from Section 3).

```bash
# 1. Backend API (NestJS + PostgreSQL) — http://localhost:4000/api, docs at /api/docs
cd api
docker compose up -d        # Postgres on :5433
cp .env.example .env        # set JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run db:reset            # create schema + demo data
npm run start:dev

# 2. Web app — http://localhost:3000
cd web
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000/api
npm install && npm run dev
```

Tests: `npm test` in `api/` and `web/` (Vitest; `npm run test:cov` for coverage).
`npm run test:e2e` in `api/` is a smoke test against the running API (run `db:reset` first).

### Login modes

| Mode | How it works |
|---|---|
| **Pet owner** | Self-registers at `/register`, signs in on the *Pet owner* tab |
| **Care provider** | Self-registers at `/register?role=provider`; the listing stays hidden until an admin approves it |
| **Pet trainer** | Self-registers at `/register?role=trainer` as an individual trainer or a training company; the profile stays hidden until an admin approves it |
| **Clinic / Shop** | Self-registers at `/register?role=business` as an animal clinic or pet shop; the listing stays hidden until an admin approves it |
| **Guest** | *Guest* tab, no account. Read-only view of a demo owner account (writes return 403) |
| **Admin** | Never self-registered. Created on API start from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `api/.env` |

Each tab only accepts its own account type. Demo accounts after `db:reset` (password `password123`):
`sanduni@pawslk.test` (owner), `provider1..5@pawslk.test` (`provider4` pending approval), `trainer1..4@pawslk.test` (`trainer4` pending approval), `business1..3@pawslk.test` (clinic/shop owners, `business3` pending approval).
The admin uses the `.env` credentials. The OpenAPI spec is served at `/api/openapi.json`.

## Pet training

Besides boarding and care, owners can find and book **pet training**. Trainers are individuals or companies/centres.

- **Owners:** search `/trainers` (by name/city, individual vs company, programme, session type), view credentials and price, request a number of sessions for a pet, and track requests under *Training*.
- **Trainers:** manage the profile (programmes, session types, languages, certifications, price per session) and confirm/decline/complete requests from `/trainer`. Owner contact details are shown once a request is confirmed.
- **Admin:** approves trainers before they are listed, like care providers.

API: `GET /trainers`, `GET /trainers/:id`, `GET|PUT /trainer/me`, `POST|GET /training-bookings`, `PATCH /training-bookings/:id/{confirm|decline|complete|cancel}`, `POST /training-bookings/:id/payment`, `GET /admin/trainers`.
Payment is recorded manually (paid/unpaid), as with boarding.

## Clinics & pet shops

Browse-only directory (no booking or purchase): `/places`, open to everyone including guests.

- **Where listings come from:** clinic/shop owners register themselves (*Clinic / Shop* tab) and fill in their listing, and admins can also add listings directly (`/admin/places/new`, published immediately, no owner account). Self-registered listings are hidden until an admin approves them.
- **What a listing has:** up to **6 photos**, services (clinic) or items (shop), opening hours per weekday, holidays, *appointment required / walk-in*, phone numbers, address and map location. The location opens in **Google Maps** (exact pin when coordinates are set, otherwise an address search). Owners can paste a Google Maps link and the coordinates are filled in.
- **Search:** by name/city, clinic vs shop, service or item, appointment vs walk-in, and *open now*.

The same photos / hours / holidays / appointment / phones / address / map fields are also on **care provider** and **trainer / training centre** profiles, shown on their public pages.

**Admin controls:** approve or reject new clinics, shops, providers and trainers; **deactivate / reactivate** any live provider, trainer, clinic or shop (hidden from search and unbookable until reactivated). API: `PATCH /admin/listings/{provider|trainer|place}/:id/{deactivate|activate}`.

Notes: edits to an approved listing go live immediately (there is no re-review), and one listing per business account. Photos are stored on local disk under `api/uploads` (swap for S3 before production).

## 9. Roadmap beyond Release 1

- **Release 2 (Next):** Online payments, ratings & reviews, recurring daycare bookings, provider staff management
- **Release 3 (Later):** Live video/camera access, GPS tracking, wearable integrations, AI-generated daily summaries (built from data already captured in Release 1)

---

## 10. Suggested success metrics for Release 1

- % of bookings with a completed daily log
- % of owners who open the daily summary
- Average time from booking request to confirmation
- Missed-task alert rate
- Repeat booking rate
