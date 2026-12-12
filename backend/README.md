# Travel Planner Backend

The backend runs locally with FastAPI, SQLite, and a built in itinerary generator. It does not need Supabase credentials or an AI API key for local development.

## Run locally on Windows

```powershell
cd backend
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
python -m uvicorn app.main:app --reload
```

The database is created at `backend/data/travel_planner.db` on first startup. The API docs are at <http://localhost:8000/docs> and the health check is <http://localhost:8000/health>.

For macOS/Linux, create and activate the virtual environment with `python3 -m venv .venv` and `source .venv/bin/activate`, then use the same install and startup commands.

Set `AI_PROVIDER=mock` for the offline generator. Groq, HuggingFace, and Ollama are optional provider settings. Supabase is not needed for this local version.
