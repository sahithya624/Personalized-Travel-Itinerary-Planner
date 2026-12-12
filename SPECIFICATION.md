# Personalized Travel Itinerary Planner — Master Specification

**Document role:** Single project build and operating specification  
**Project type:** Full-stack travel planning web application  
**Status:** Describes the current repository and defines the requirements for completing, maintaining, and deploying it  
**Implementation baseline:** React 18 + Vite frontend; Python + FastAPI backend; SQLite local database; deterministic local itinerary provider with optional external LLM providers

This document is the master reference for the product. It covers the product goals, system structure, interface, data, API, AI behavior, implementation sequence, setup, deployment, and completion criteria. Existing focused documents such as `API.md`, `ARCHITECTURE.md`, `SETUP.md`, and `DEPLOYMENT.md` may provide additional operational detail, but must stay consistent with this specification. When documentation and code differ, verify behavior in the code and update this document and the related documentation together.

## 1. Product definition

### 1.1 Purpose

Help a traveler create, save, revisit, and export a personalized day-by-day trip itinerary. A traveler supplies a destination, travel dates, budget, group size, travel style, interests, pace, dietary restrictions, and mobility concerns. The system saves the trip and generates a structured itinerary using the configured provider.

### 1.2 Users

- **Guest:** Visits the landing page, learns about the planner, and can register or sign in.
- **Registered traveler:** Creates and manages trips, explores example destinations, views activity history, generates itineraries, and exports an itinerary as PDF.
- **Maintainer:** Configures the local environment, database, AI provider, CORS origins, and deployment.

### 1.3 Product outcomes

- A new user can register, sign in, create a trip, generate and view an itinerary, and export it.
- A returning user can see saved trips, reopen trip details, and review recent trip activity.
- The app works locally without a hosted database or AI key by using SQLite and the local deterministic itinerary provider.
- Optional Groq, Hugging Face, and Ollama providers can be configured through backend settings.
- The interface is responsive, understandable, and usable with reduced-motion preferences.

### 1.4 Scope and accuracy of claims

The current project includes authentication, trip management, itinerary generation, a destination exploration page, activity history, and PDF export. The local provider generates a predictable structured itinerary from the submitted trip details; it does not verify live opening hours, prices, availability, or current travel conditions. Explore destinations are currently curated in the frontend. There is no connected maps, geocoding, live booking, or route optimization service in the current implementation. Product copy must not imply that these external or live capabilities are already implemented. They can be added as separately scoped features.

## 2. Four-phase delivery plan

Use these phases in order for a fresh build or as a completion map for the current repository. Each phase has concrete outputs and a review gate.

### Phase 1 — Start from scratch: define and prepare

**Goal:** Establish a reproducible project baseline and agree on behavior before implementation.

1. Confirm the product outcomes, user roles, supported trip inputs, core user journey, and in-scope features from Section 1.
2. Create the repository layout in Section 3. Keep frontend, backend, database assets, and project documentation in distinct folders.
3. Install the required runtimes and dependencies: Python 3.10+ and Node.js 18+; use the versions supported by the checked-in dependency files.
4. Create backend and frontend environment files from their example templates. Keep credentials out of source control. Use SQLite and the mock/local AI provider for the initial build.
5. Define the interface contract, database entities, routes, and acceptance criteria in Sections 6–9 before connecting the layers.

**Deliverables:** Repository skeleton, dependency manifests, environment templates, agreed requirements, and a running empty frontend/backend baseline.  
**Exit criteria:** Both development servers start locally; configuration has safe local defaults; no secret is committed; scope and data/API contracts are documented.

### Phase 2 — Build the foundation and layout

**Goal:** Build the visual system, navigation, backend structure, and persistent data foundation.

1. Set global typography, color tokens, spacing, buttons, cards, inputs, responsive breakpoints, focus states, and motion behavior in the frontend.
2. Build the application shell and route navigation. Use public routes for landing, login, and registration, and protected routes for the traveler workspace.
3. Build shared components: sidebar, top bar, page transitions, loading/error/empty states, and travel-themed decorative elements. Decorative animation must respect reduced-motion settings and must not block navigation.
4. Initialize FastAPI, CORS, settings, structured error handling, authentication utilities, SQLite persistence, and service/schema layers.
5. Implement and document the database entities and API contract before wiring page-specific interactions.

**Deliverables:** Design foundation, responsive shell, route map, reusable UI components, initialized database, and backend service boundaries.  
**Exit criteria:** Direct navigation to each route renders the correct shell; protected routes require authentication; database initialization is repeatable; API docs and health endpoint are available.

### Phase 3 — Create the pages and core journeys

**Goal:** Implement each user-facing page and connect it to the foundational services.

1. Build the public landing, registration, and login pages, including input validation, clear errors, loading behavior, and successful navigation.
2. Build the authenticated dashboard with trip summaries, trip cards, empty/loading/error states, trip deletion, and a clear create-trip action.
3. Build the three-step trip form: destination and dates; travel style and interests; group size, pace, budget, dietary restrictions, and mobility concerns.
4. Build the trip detail page with trip metadata, itinerary generation, day-by-day display, generation progress and errors, and PDF export.
5. Build Explore and Trip Activity pages. Explore currently uses curated destination data; history displays backend activity records. Clearly distinguish static example content from live data.
6. Connect frontend API calls and auth state to backend endpoints. Preserve a coherent browser refresh and sign-out experience.

**Deliverables:** Complete page set, frontend/backend integration, and the main traveler journey from registration through itinerary export.  
**Exit criteria:** A user can complete the end-to-end flow; trip and itinerary data persist; pages handle empty, loading, validation, not-found, and request-failure states; user-owned data is protected by the backend.

### Phase 4 — Integrate, verify, document, and release

**Goal:** Make the application reliable to operate and ready for its selected hosting environment.

1. Verify API schemas and frontend payloads agree, including date formats, INR budget fields, itinerary day fields, and error responses.
2. Verify account ownership on every trip, itinerary, and history operation; use a strong production secret; restrict production CORS to approved origins; never expose provider credentials in the frontend.
3. Configure the selected AI provider and confirm structured itinerary parsing and useful failure behavior. Keep the local provider usable for offline development.
4. Review responsive layouts, keyboard access, labels, contrast, reduced motion, long itinerary content, PDF page breaks, and image fallbacks.
5. Complete the applicable acceptance checklist in Section 10. Run only the checks appropriate to the current release and record their results.
6. Configure deployment environment variables, build commands, service URLs, persistence expectations, and backup/monitoring practices for the chosen hosting providers.
7. Update setup, API, architecture, and deployment documentation whenever implementation changes. Treat this master spec as the project-wide source of requirements.

**Deliverables:** Release configuration, recorded verification results, deployment instructions, and synchronized project documentation.  
**Exit criteria:** A clean environment can be configured from the docs; production secrets and origins are configured; the primary journey and ownership boundaries are verified; known limitations are documented.

## 3. Repository and module layout

Keep the existing repository layout unless an implementation change has a clear reason to move a module.

```text
project-root/
├── SPECIFICATION.md          # Master project specification
├── README.md                 # Project overview and entry point
├── SETUP.md                  # Local setup
├── API.md                    # Endpoint reference
├── ARCHITECTURE.md           # System/component architecture
├── DEPLOYMENT.md             # Hosting and release instructions
├── PROJECT_COMPLETION.md     # Historical delivery notes; keep current or mark archival
├── render.yaml               # Backend hosting configuration
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app, middleware, routers, health
│   │   ├── config.py         # Environment-backed settings
│   │   ├── routes/           # HTTP endpoints
│   │   ├── schemas/          # Request/response validation
│   │   ├── services/         # User, trip, history, AI business logic
│   │   ├── prompts/          # Itinerary prompts
│   │   ├── models/           # Domain/data model definitions
│   │   ├── db/               # SQLite initialization and access
│   │   └── utils/            # Auth and error helpers
│   ├── requirements.txt
│   └── .env.example
├── database/
│   └── schema.sql            # Reference/hosted SQL schema; clarify its target database
└── frontend/
    ├── src/
    │   ├── main.jsx          # Router and app shell
    │   ├── pages/            # Route-level screens
    │   ├── components/       # Shared visual components
    │   ├── services/api.js    # HTTP client and endpoint wrappers
    │   ├── store/             # Zustand state
    │   ├── hooks/             # Shared React hooks
    │   ├── utils/             # Images and PDF export
    │   └── index.css          # Global styles and tokens
    ├── public/images/
    ├── package.json
    └── .env.example
```

## 4. Technology and runtime requirements

| Area | Current implementation | Requirement |
|---|---|---|
| Frontend | React 18, Vite, React Router, Zustand, Axios | Keep page routing, auth/trip state, and API access separated into their existing layers. |
| Styling and motion | Tailwind CSS, global CSS, Framer Motion, Lucide React | Responsive, consistent, keyboard-usable UI; honor reduced-motion preferences. |
| Backend | Python, FastAPI, Pydantic | Validate requests at the boundary; keep business behavior in services. |
| Local persistence | SQLite | Initialize schema automatically; enable foreign keys; store the local DB outside source-controlled code. |
| Authentication | Password hashing and signed JWT bearer tokens | Enforce authentication and ownership server-side on every private resource. |
| Itinerary provider | Local deterministic provider; optional Groq, Hugging Face, Ollama | Provider selected through backend environment settings; normalize output to the itinerary schema. |
| PDF | Frontend-generated PDF utility | Export saved itinerary and trip details in readable, paginated format. |
| Hosting | Vercel frontend / Render backend are represented in the repository | Treat providers as deployment options; configure durable database storage before using SQLite on ephemeral hosts. |

The older architecture and completion documents mention Supabase/PostgreSQL as though it were active. The current setup and backend configuration use SQLite. Supabase credentials do not activate a Supabase adapter. A hosted database migration is a separate implementation task; do not claim it is enabled until a database adapter and migration path exist.

## 5. Application map and page layout requirements

| Route | Access | Page purpose and layout | Main interactions |
|---|---|---|---|
| `/` | Public | Travel-themed hero, navigation, feature overview, how-it-works, team/about, contact/footer sections. | Navigate to register/login and within-page sections. |
| `/register` | Public | Responsive split layout with travel illustration/branding and registration form. | Validate name, email, password (minimum 8 characters), and confirmation; register, log in, then open dashboard. |
| `/login` | Public | Responsive split layout with branding and email/password form. | Authenticate, store token/user state, open dashboard, show useful errors. |
| `/dashboard` | Protected | Workspace shell with sidebar/top bar, trip overview, summary cards, and trip list. | Start trip, open a trip, delete a trip after confirmation. |
| `/create-trip` | Protected | Focused multi-step form with progress indicator and back/continue controls. | Collect destination/dates/preferences, validate, save, then open trip detail. |
| `/trip/:tripId` | Protected | Trip summary and itinerary detail with day sections, status feedback, and export action. | Load trip and saved itinerary, generate/regenerate itinerary, expand days, export PDF. |
| `/explore` | Protected | Curated destination cards with category filters and destination detail presentation. | Browse example places and start a trip with a selected destination. |
| `/history` | Protected | Activity timeline/list with action labels, timestamps, and links to relevant trips where available. | Review recent activity. Any filter/search control must actually filter data before being represented as functional. |

### 5.1 Shared layout rules

- Use the authenticated workspace shell consistently on dashboard, explore, history, and trip detail pages.
- Keep the trip creation flow focused and usable at mobile widths; retain form values when navigating between steps.
- Provide visible page headings, field labels, focus indicators, disabled/loading button states, and actionable error messages.
- Use responsive behavior rather than fixed-width content that causes horizontal scrolling on phones.
- Provide text alternatives for meaningful images; mark decorative visuals as hidden from assistive technology.
- Avoid making decorative animations or cursor effects necessary to understand or operate the product.

## 6. Functional requirements and core flows

### 6.1 Account flow

1. Registration accepts a name, valid email, and password of at least eight characters; the browser confirms the password before submission.
2. The backend normalizes email comparison, hashes passwords, rejects duplicate accounts, and returns a safe user profile without a password hash.
3. Login verifies credentials and issues a signed bearer token. The frontend stores the token and user identity and attaches the token to private API requests.
4. Private routes redirect unauthenticated users to login. Invalid/expired-token responses clear client auth state and send the user to login.
5. Logout clears client auth state. No password, secret key, or provider key is stored in frontend source or browser storage.

### 6.2 Trip creation flow

The form has three steps:

1. **Basics:** destination, start date, end date.
2. **Preferences:** travel style and one or more interests.
3. **Logistics:** group size, pace, positive daily budget in INR, optional dietary restrictions, optional mobility concerns.

Validate that destination is non-empty, both dates are present, end date is on or after start date, group size is 1–20, and budget is positive. The API remains authoritative and validates all submitted values. A successful save returns a trip identifier and navigates to `/trip/:tripId`.

### 6.3 Itinerary flow

1. Load the trip from the backend and attempt to load its saved itinerary.
2. When generating, show progress and prevent duplicate submissions.
3. Build a prompt using destination, dates, travel style, interests, group size, pace, daily budget, dietary restrictions, and mobility concerns.
4. Ask the configured AI provider for structured day data; parse and validate it before persistence.
5. Save one current itinerary per trip. Create one day item per trip date with morning, afternoon, evening, food recommendation, accommodation information, transport tips, and estimated INR cost.
6. Render the saved result by day and allow PDF export. On errors, keep the trip accessible and show a useful retry path.

The current trip detail UI collects a departure city locally before generation, but the backend prompt currently does not receive that value. Treat departure-city-aware planning as incomplete until the value is included in the trip model/API and prompt. Likewise, do not label itineraries as live-verified or route-optimized without connected data and calculation services.

### 6.4 Dashboard, Explore, and activity

- Dashboard lists only the authenticated traveler’s trips and provides trip count/destination summaries, create, open, and delete actions.
- Explore presents curated sample destinations. Selecting one can prefill destination in the trip form; ratings, prices, and reviews must be presented as editorial/sample content unless backed by a live source.
- Activity history records actions such as trip creation, itinerary generation, and trip deletion, and returns only the current user’s records.
- Empty, loading, and failure states are required for remote data pages. Search/filter controls must have implemented behavior or be omitted/disabled.

## 7. Data model

The active local database is SQLite, initialized by the backend. Use foreign keys and indexes for user/date lookups. Store dates in ISO `YYYY-MM-DD` form and timestamps in UTC ISO-8601 form. JSON columns are serialized JSON text in SQLite.

| Entity | Important fields | Relationship and purpose |
|---|---|---|
| `users` | `id`, unique case-insensitive `email`, `name`, `password_hash`, `created_at`, `updated_at` | Account identity; password hashes never leave the backend. |
| `preferences` | `id`, unique `user_id`, `theme`, `currency`, `settings`, timestamps | Per-user application preferences; default currency is INR. |
| `trips` | `id`, `user_id`, `destination`, `start_date`, `end_date`, JSON `preferences`, timestamps | Belongs to one user; trip preferences include style, interests, group, pace, budget, dietary, mobility. |
| `itineraries` | `id`, unique `trip_id`, `destination`, `duration_days`, `total_estimated_cost`, JSON `itinerary_days`, `notes`, timestamps | Current saved itinerary for a trip; deleting its trip cascades. |
| `saved_places` | `id`, `trip_id`, `user_id`, `name`, `description`, `location_type`, optional coordinates/cost/website, `created_at` | Schema supports saved places. A complete user-facing save/manage flow is not currently exposed by the listed API. |
| `history` | `id`, `user_id`, `action`, `entity_type`, `entity_id`, JSON `details`, `created_at` | User activity timeline. |

`database/schema.sql` is a SQL schema artifact and must clearly state its target database. Keep it aligned with the active SQLite model or label it as a separate hosted-database migration/reference. Do not imply PostgreSQL is the active local database.

## 8. API contract

The current FastAPI app mounts routes at `/auth` and `/trips` without an `/api` prefix. JSON requests/responses use `Content-Type: application/json`. Private requests use `Authorization: Bearer <token>`.

| Method and path | Access | Behavior |
|---|---|---|
| `GET /` | Public | API welcome/version information and docs path. |
| `GET /health` | Public | Health status. |
| `POST /auth/register` | Public | Create account; return safe user profile. |
| `POST /auth/login` | Public | Verify credentials; return access token, token type, user ID. |
| `GET /auth/me` | Authenticated | Return current safe user profile. |
| `POST /trips` | Authenticated | Create a trip for the current user. The authenticated identity is authoritative; never permit a body `user_id` to grant access to another account. |
| `GET /trips` | Authenticated | List current user’s trips. |
| `GET /trips/user/saved-places` | Authenticated | List current user’s saved places. |
| `GET /trips/user/history` | Authenticated | List current user’s activity history. |
| `GET /trips/{trip_id}` | Authenticated | Return a trip only when it belongs to the current user. |
| `DELETE /trips/{trip_id}` | Authenticated | Delete an owned trip and related data; log the action. |
| `POST /trips/{trip_id}/generate-itinerary` | Authenticated | Generate and save the itinerary for an owned trip. |
| `GET /trips/{trip_id}/itinerary` | Authenticated | Return an itinerary only when its parent trip belongs to the current user. |

Static trip routes must be registered before parameterized `/{trip_id}` routes. Return consistent status codes: `401` unauthenticated, `404` missing or inaccessible owned resource, `422` invalid input/provider output, and an appropriate server error for unexpected failures. Do not expose stack traces, credentials, or sensitive implementation details in production responses.

### 8.1 Request/response field contract

Trip creation payload:

```json
{
  "destination": "Jaipur, India",
  "start_date": "2026-11-12",
  "end_date": "2026-11-15",
  "preferences": {
    "travel_style": "cultural",
    "interests": ["history", "food"],
    "group_size": 2,
    "pace": "moderate",
    "budget_per_day_inr": 5000,
    "dietary_restrictions": [],
    "mobility_concerns": null
  }
}
```

Each itinerary day includes `day`, `date`, `morning`, `afternoon`, `evening`, `food_recommendations`, `accommodation_info`, `transport_tips`, and `estimated_cost_inr`. Preserve INR naming consistently between UI, schema, prompt, persistence, and export.

## 9. Configuration and local operation

### 9.1 Backend settings

Use `backend/.env.example` as the authoritative template. Current settings include:

- `DATABASE_PATH` — defaults to `data/travel_planner.db`, resolved relative to the backend package.
- `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES` — signing configuration; replace the development secret before deployment.
- `AI_PROVIDER` — `mock`, `groq`, `huggingface`, or `ollama`; `mock` is the no-key local default.
- `GROQ_API_KEY`, `HUGGINGFACE_API_KEY`, `OLLAMA_BASE_URL` — provider configuration, backend only.
- `DEBUG`, `ENVIRONMENT`, `BACKEND_URL`, `FRONTEND_URL`, `LOG_LEVEL` — runtime and CORS configuration.
- `SUPABASE_*` settings exist as optional placeholders; they do not switch the app away from SQLite.

### 9.2 Frontend settings

- `VITE_API_URL` — backend base URL; defaults to `http://localhost:8000` in the frontend client.
- Never put a private API key or database credential in a `VITE_*` variable; frontend build-time variables are public.

### 9.3 Local startup (PowerShell)

From the project root, start the backend in one terminal:

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
python -m uvicorn app.main:app --reload
```

Start the frontend in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`; backend API docs are at `http://localhost:8000/docs`, and health is at `http://localhost:8000/health`. The database is initialized on backend startup. Use the local `mock` provider for offline use.

## 10. Security, quality, and acceptance criteria

### 10.1 Security and privacy requirements

- Hash passwords with a suitable password-hashing algorithm and compare hashes safely.
- Sign JWTs with a strong secret supplied through deployment configuration; do not ship the development secret.
- Derive user identity from the verified token on the backend. Treat client-supplied user IDs and query parameters as untrusted.
- Check ownership for trip reads, deletion, itinerary reads/generation, and user-specific saved places/history.
- Keep provider keys and database credentials on the backend; do not log secrets or passwords.
- Restrict production CORS origins and use HTTPS in production.
- Configure persistent storage and backups for any hosted database/file-based SQLite deployment.
- Return safe, useful errors without internal traces in production.

### 10.2 Functional acceptance checklist

- [ ] A new traveler can register, then sign in and reach the dashboard.
- [ ] Invalid inputs and duplicate email produce understandable errors.
- [ ] A signed-out user cannot use protected frontend routes or private API data.
- [ ] A traveler can create a valid trip through all three steps and reopen it after refresh.
- [ ] Invalid dates, missing destination, invalid group size, and non-positive budget are rejected by the API.
- [ ] An owned trip can generate an itinerary matching trip duration and schema.
- [ ] An existing itinerary can be reloaded and exported to a readable multi-page PDF.
- [ ] A traveler cannot read, generate, or delete another user’s trip by changing IDs or request payloads.
- [ ] Dashboard, Explore, history, and trip detail provide suitable loading, empty, and error states.
- [ ] Layout remains usable on mobile and desktop; keyboard focus and reduced-motion settings are respected.
- [ ] Local startup works with SQLite and the mock provider and requires no hosted credentials.
- [ ] Deployment configuration uses production secrets, correct frontend/backend origins, and persistent data storage.

### 10.3 Known implementation gaps to track

These are specification findings from the current code/document review, not claims that the features are already complete:

- Older README/architecture/completion content presents Supabase/PostgreSQL as active; current `SETUP.md`, backend configuration, and database layer use SQLite. Keep docs consistent and implement a real adapter before claiming hosted Supabase support.
- Ownership must be enforced on every private endpoint. In particular, itinerary lookup must verify ownership through its parent trip; frontend route protection alone is insufficient.
- The trip API currently accepts an optional `user_id` body field and contains demo identity fallback behavior. Authenticated identity must remain authoritative in any production-ready behavior.
- Departure city is collected in the trip detail UI but is not currently part of the persisted trip contract or itinerary prompt.
- The schema includes saved places, but the API shown in the app exposes listing rather than a complete create/update/delete workflow.
- Some Explore content is static and history filter controls should only be presented as working when wired to filtering behavior.
- Marketing copy mentions route optimization and real-time estimates; those require map/routing/live data integrations that are not present in the current implementation.
- SQLite is suitable for local development. A hosted deployment needs durable storage or a production database adapter; ephemeral disk may lose data.

## 11. Deployment and release requirements

The repository includes Vercel frontend configuration and Render backend configuration. Before release:

1. Set `VITE_API_URL` to the deployed backend origin.
2. Set the backend `FRONTEND_URL` to the exact deployed frontend origin(s); avoid broad wildcard CORS when credentials are used.
3. Set a unique strong `SECRET_KEY`, production `ENVIRONMENT`, and appropriate debug/logging values.
4. Configure provider credentials only when using an external AI provider, and store them as backend secrets.
5. Choose persistent database storage. Do not depend on ephemeral service files for production user data.
6. Ensure the backend start command, health check, frontend build, and client-side route fallback work in the host environment.
7. Record the deployed URLs, environment variable names (never their values), data backup/restore approach, and a rollback procedure in `DEPLOYMENT.md`.

## 12. Change management and definition of done

For each feature, update requirements, page/API/data behavior, and acceptance criteria in this file before or alongside implementation. Keep focused docs linked and consistent. A feature is done when its UI, API, validation, persistence, ownership checks, responsive/error states, configuration, documentation, and relevant acceptance checks agree. Record known gaps openly and distinguish implemented behavior from future scope.

### Current project documentation

- [Local setup](SETUP.md)
- [API reference](API.md)
- [Architecture guide](ARCHITECTURE.md)
- [Deployment guide](DEPLOYMENT.md)
- [Project completion notes](PROJECT_COMPLETION.md)

