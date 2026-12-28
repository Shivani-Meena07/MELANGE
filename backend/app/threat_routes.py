from datetime import datetime
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from src.threat_engine import service, sandworm
from src.threat_engine.schemas import EnvironmentalReading
from app.member3_threats.adapters import snapshot
from app.member3_threats.models import Simulation

from app.database import db


router = APIRouter(prefix="/api", tags=["Threat Intelligence"])

class ThreatAssessmentRequest(Simulation):
    pass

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

    if payload.region_id != region_id:
        raise HTTPException(
            status_code=422,
            detail="Payload region_id does not match extraction site region"
        )

    try:
        assessment = service.assess(snapshot(payload))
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
        ) from error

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