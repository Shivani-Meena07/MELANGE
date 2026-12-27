from datetime import datetime
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from src.threat_engine import service, sandworm
from src.threat_engine.schemas import EnvironmentalReading

from app.database import db


router = APIRouter(prefix="/api", tags=["Threat Intelligence"])


class WeatherInput(BaseModel):
    observed_at: datetime
    wind_speed_kmh: float = Field(ge=0)
    dust_density_pct: float = Field(ge=0, le=100)
    visibility_m: float = Field(ge=0)


class WormSignalInput(BaseModel):
    observed_at: datetime
    seismic_index: float = Field(ge=0, le=100)
    vibration_index: float = Field(ge=0, le=100)
    extraction_intensity_pct: float = Field(ge=0, le=100)


class ThreatAssessmentRequest(BaseModel):
    site_id: str
    as_of: datetime
    weather: list[WeatherInput]
    signals: list[WormSignalInput]
    storm_minutes: Optional[int] = Field(default=None, gt=0)
    worm_minutes: Optional[int] = Field(default=None, gt=0)


@router.post("/threat-assessment")
def create_threat_assessment(payload: ThreatAssessmentRequest):

    site = db.extraction_sites.find_one(
        {"site_id": payload.site_id},
        {"_id": 0}
    )

    if site is None:
        raise HTTPException(
            status_code=404,
            detail="Extraction site not found"
        )

    region_id = site.get("region_id")

    if not region_id:
        raise HTTPException(
            status_code=400,
            detail="Extraction site has no region assigned"
        )

    try:
        weather = tuple(
            EnvironmentalReading(
                region_id=region_id,
                observed_at=item.observed_at,
                wind_speed_kmh=item.wind_speed_kmh,
                dust_density_pct=item.dust_density_pct,
                visibility_m=item.visibility_m
            )
            for item in payload.weather
        )

        signals = tuple(
            sandworm.Observation(
                region_id=region_id,
                observed_at=item.observed_at,
                seismic_index=item.seismic_index,
                vibration_index=item.vibration_index,
                extraction_intensity_pct=item.extraction_intensity_pct
            )
            for item in payload.signals
        )

        snapshot = service.Snapshot(
            region_id=region_id,
            site_id=payload.site_id,
            as_of=payload.as_of,
            weather=weather,
            signals=signals,
            storm_minutes=payload.storm_minutes,
            worm_minutes=payload.worm_minutes
        )

        assessment = service.assess(snapshot)


        assessment_data = service.to_data(assessment)

        db.threat_assessments.insert_one({
            "site_id": payload.site_id,
            "region_id": region_id,
            "as_of": payload.as_of,
            "created_at": datetime.now().astimezone(),
            "data_source": "request_payload",
            "assessment": assessment_data
        })

        return {
            "status": "success",
            "data_source": "request_payload",
            "assessment": assessment_data,
            "saved_to_database": True
        }

    except (ValueError, TypeError) as error:
        raise HTTPException(
                status_code=422,
                 detail=str(error)
            )

@router.get("/threat-assessments/{site_id}")
def get_threat_assessments(site_id: str):

    site = db.extraction_sites.find_one(
        {"site_id": site_id},
        {"_id": 0}
    )

    if site is None:
        raise HTTPException(
            status_code=404,
            detail="Extraction site not found"
        )

    assessments = list(
        db.threat_assessments.find(
            {"site_id": site_id},
            {"_id": 0}
        ).sort("created_at", -1)
    )

    return {
        "status": "success",
        "site_id": site_id,
        "total_assessments": len(assessments),
        "assessments": assessments
    }