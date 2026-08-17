import os

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from . import models
from .database import engine
from .routers import ai, auth, earth, farmers, fields, soil

models.Base.metadata.create_all(bind=engine)

# SQLite + create_all() only creates missing TABLES, not missing columns on
# tables that already exist. Patch newly-added columns onto an existing dev
# database here instead of dropping/recreating it (which would wipe every
# real signup made against it so far).
with engine.begin() as conn:
    field_columns = {col["name"] for col in inspect(conn).get_columns("fields")}
    if "previous_crop" not in field_columns:
        conn.execute(text("ALTER TABLE fields ADD COLUMN previous_crop VARCHAR"))
    if "recommended_crop" not in field_columns:
        conn.execute(text("ALTER TABLE fields ADD COLUMN recommended_crop VARCHAR"))
    if "confidence_score" not in field_columns:
        conn.execute(text("ALTER TABLE fields ADD COLUMN confidence_score FLOAT"))
    if "predicted_yield" not in field_columns:
        conn.execute(text("ALTER TABLE fields ADD COLUMN predicted_yield FLOAT"))

    farmer_columns = {col["name"] for col in inspect(conn).get_columns("farmers")}
    if "acres" not in farmer_columns:
        conn.execute(text("ALTER TABLE farmers ADD COLUMN acres FLOAT"))
    if "water_source" not in farmer_columns:
        conn.execute(text("ALTER TABLE farmers ADD COLUMN water_source VARCHAR"))
    if "previous_crop" not in farmer_columns:
        conn.execute(text("ALTER TABLE farmers ADD COLUMN previous_crop VARCHAR"))

app = FastAPI(title="GreenFarm AI API")

# Comma-separated list of allowed frontend origins. Defaults to the local
# Vite dev server; production sets ALLOWED_ORIGINS to the deployed Vercel URL.
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(fields.router)
app.include_router(farmers.router)
app.include_router(ai.router)
app.include_router(soil.router)
app.include_router(earth.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "GreenFarm AI API"}
