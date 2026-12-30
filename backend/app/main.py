import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.database import check_connection, db
from app.threat_routes import router as threat_router
from app.member3_threats.router import router as threats_router
from app.machinery_routes import router as machinery_router
from app.maintenance_routes import router as maintenance_router
from app.water_routes import router as water_router

app = FastAPI(
    title="MELANGE API",
    description="Arrakis Resource Intelligence System",
    version="1.0.0"
)

IS_PRODUCTION = os.getenv("APP_ENV", "development").strip().lower() == "production"

LOCAL_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
    "http://localhost:5177",
    "http://localhost:5178",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:5177",
]

PRODUCTION_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=(
        PRODUCTION_ORIGINS
        if IS_PRODUCTION
        else LOCAL_ORIGINS + PRODUCTION_ORIGINS
    ),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(threat_router)
app.include_router(threats_router)
app.include_router(machinery_router)
app.include_router(maintenance_router)
app.include_router(water_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to MELANGE Backend",
        "status": "Running"
    }


@app.get("/api/health")
def health():
    return {"status": "healthy"}


@app.get("/api/db-health")
def database_health():
    connected = check_connection()

    return {
        "database": "MongoDB",
        "connected": connected
    }


@app.get("/api/db-debug")
def database_debug():
    if IS_PRODUCTION:
        raise HTTPException(status_code=404, detail="Not found")

    return {
        "database_name": db.name,
        "regions_count": db.regions.count_documents({}),
        "extraction_sites_count": db.extraction_sites.count_documents({})
    }


@app.get("/api/regions")
def get_regions():
    regions = list(db.regions.find({}, {"_id": 0}))
    return regions


@app.get("/api/extraction-sites")
def get_extraction_sites():
    sites = list(db.extraction_sites.find({}, {"_id": 0}))
    return sites


@app.get("/api/extraction-sites/{site_id}")
def get_extraction_site(site_id: str):
    site = db.extraction_sites.find_one(
        {"site_id": site_id},
        {"_id": 0}
    )

    if site is None:
        raise HTTPException(
            status_code=404,
            detail="Extraction site not found"
        )

    return site


@app.get("/api/regions/{region_id}")
def get_region(region_id: str):
    region = db.regions.find_one(
        {"region_id": region_id},
        {"_id": 0}
    )

    if region is None:
        raise HTTPException(
            status_code=404,
            detail="Region not found"
        )

    return region
