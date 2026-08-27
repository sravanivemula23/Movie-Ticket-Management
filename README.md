# CineWave Entertainment — Movie Ticket Booking

A full case-lifecycle ticket booking app: submit a request, check seat availability,
calculate cost, confirm, allocate seats, route to a queue by show type, and send a
confirmation notification — with SLA goal/deadline tracking throughout.

Stack: **Next.js (React + API routes) + MongoDB (Mongoose)** — one project, one deploy,
no separate backend server to wire up.

## Run locally (3 commands)

```bash
npm install
cp .env.example .env.local   # then paste your MongoDB URI into .env.local
npm run dev
```

Open http://localhost:3000. Go to **Box Office Admin** first and add a movie + a show
(seat capacity, ticket price, show type), then go back to **Book Tickets** to submit a
request and walk it through the whole flow.

Optional 4th command, if you'd rather skip manual admin data entry:

```bash
npm run seed   # adds two demo movies and three demo shows
```

### Getting a free MongoDB URI

If you don't already have one: create a free cluster at mongodb.com/atlas, add a
database user, allow access from anywhere (0.0.0.0/0) under Network Access, then copy
the connection string from "Connect → Drivers" into `MONGODB_URI`.

## Deploy to Vercel (no 404s)

1. Push this folder to a GitHub repo.
2. In Vercel, **Add New → Project**, import the repo. Framework preset auto-detects as
   **Next.js** — leave build/output settings on default.
3. Under **Environment Variables**, add `MONGODB_URI` with your connection string.
4. Deploy.

No `vercel.json` is needed — Next.js's own file-based routing (pages *and* API routes)
maps directly onto Vercel's serverless functions, which is what avoids the "page not
found" / 404 issues you get with a separately-hosted Express API or a plain React SPA.

## How the app maps to the case lifecycle

| Stage | What happens | Where |
|---|---|---|
| Intake | Customer submits Movie, Show, Ticket count (validated) | `app/page.js`, `POST /api/bookings` |
| Availability | Seats checked against the Show record | `POST /api/bookings/[id]/check-availability` |
| Availability | Total Cost = Ticket Price × Tickets | `POST /api/bookings/[id]/calculate-cost` |
| Approval | Customer reviews details, confirms or cancels | `POST /api/bookings/[id]/confirm` |
| Booking Execution | Seats allocated, Ticket ID generated, routed to a queue by show type | `POST /api/bookings/[id]/process`, `lib/decisionTable.js` |
| Resolved | Confirmation email generated and shown | `lib/correspondence.js` |
| (ongoing) | SLA goal (1 day) / deadline (2 days) evaluated live, priority auto-raised | `lib/sla.js` |

`Movie` and `Show` are separate reusable data collections (not embedded in the booking
case), referenced by ID — so the same movie/show can back many booking requests.

## Project structure

```
app/
  page.js                     home: submit request + worklist
  admin/page.js                manage Movie & Show data
  booking/[id]/page.js         case detail: full lifecycle UI
  api/
    movies/route.js
    shows/route.js
    bookings/route.js
    bookings/[id]/route.js
    bookings/[id]/check-availability/route.js
    bookings/[id]/calculate-cost/route.js
    bookings/[id]/confirm/route.js
    bookings/[id]/process/route.js
models/          Mongoose schemas: Movie, Show, BookingCase
lib/              db connection, SLA logic, routing rules, email template
scripts/seed.js   optional demo data
```
