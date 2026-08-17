# GreenFarm AI — Backend

FastAPI backend for GreenFarm AI. Replaces the frontend's localStorage-only
demo persistence with a real SQLite database, real bcrypt+JWT auth, and
server-side AI/soil calls so the Groq and OpenRouter API keys are no longer
exposed in the browser bundle.

## Run it

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Interactive API docs: http://localhost:8000/docs

## Environment variables (`.env`)

| Key | Purpose |
|---|---|
| `JWT_SECRET` | Signs login sessions. Auto-generated; keep it secret. |
| `GROQ_API_KEY` | Powers `/ai/crop-reasoning` (real Llama text model). |
| `OPENROUTER_API_KEY` | Powers `/ai/pest-diagnosis` (real Gemma vision model, free tier). |

## Endpoints

- `POST /auth/signup`, `POST /auth/login` — real bcrypt password hashing, returns a JWT.
- `GET /auth/me` — current user from the JWT.
- `GET /fields`, `POST /fields`, `DELETE /fields/{id}` — a farmer's own pinned field(s).
- `GET /farmers`, `POST /farmers`, `DELETE /farmers/{id}` — an extension officer's managed farmer list (403 for farmer-role accounts).
- `POST /ai/crop-reasoning` — real Groq-generated crop recommendation sentence.
- `POST /ai/pest-diagnosis` — real Gemma vision diagnosis of an uploaded leaf photo.
- `GET /soil?lat=&lon=` — real soil properties (pH, nitrogen, organic carbon, sand/silt/clay) from ISRIC SoilGrids.

## Known real-world limits (not bugs)

- **SoilGrids coverage is patchy in Pakistan.** Some coordinates have no
  ground-truth soil profile, so `/soil` reports `available: false` per
  property for those points rather than inventing a number.
- **No real Pakistan mandi/market-price API exists publicly** (confirmed via
  research — Punjab's AMIS system has no public API). Market rates stay a
  clearly-labeled simulation in the frontend; there's no `/market` endpoint
  here because there's no real data source to back it.
- **Google Earth Engine (satellite/NDVI) is not integrated.** Its free tier
  still requires a Google Cloud billing account on file, which this project
  is intentionally avoiding. Yield/carbon/land-condition stay simulated in
  the frontend for now.
