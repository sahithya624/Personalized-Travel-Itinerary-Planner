# Local Development Setup

Run the planner without Supabase or a hosted AI key. The backend stores users, trips, itineraries, saved places, and activity history in a local SQLite file.

## Requirements

- Python 3.10 or newer
- Node.js 18 or newer

## Backend

In PowerShell from the project root:

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
python -m uvicorn app.main:app --reload
```

The backend creates `backend/data/travel_planner.db` automatically. Open <http://localhost:8000/docs> for the API.

## Frontend

In a second terminal from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>, register an account, create a trip, and generate its itinerary. The default itinerary generator is local and deterministic. Set `AI_PROVIDER` in `backend/.env` to `groq`, `huggingface`, or `ollama` only after configuring that provider.

## Later: connect Supabase

The current local database implementation uses SQLite. Supabase credentials alone do not switch the app to Supabase; the repository needs a Supabase database adapter before that switch is enabled. Keep the SQLite database as the local development option.
