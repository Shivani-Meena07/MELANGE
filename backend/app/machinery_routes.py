from datetime import datetime, timezone
from typing import Literal, get_args

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.database import db


router = APIRouter(
    prefix="/api/machinery",
    tags=["Machinery"]
)


MachineryStatus = Literal[
    "Operational",
    "Under Maintenance",
    "Inactive",
    "Critical",
]
ALLOWED_MACHINERY_STATUSES = get_args(MachineryStatus)


class MachineryRecord(BaseModel):
    id: str
    name: str
    type: str
    site: str = "Unassigned"
    status: MachineryStatus = "Operational"
    utilization: float = Field(default=0, ge=0, le=100)
    condition: str = "Good"
    lastMaintenance: str
    nextMaintenance: str


@router.get("/")
def get_machinery():
    return list(db.machinery.find({}, {"_id": 0}))


@router.get("/{equipment_id}")
def get_machinery_by_id(equipment_id: str):
    record = db.machinery.find_one(
        {"id": equipment_id},
        {"_id": 0}
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Machinery not found"
        )

    return record


@router.post("/")
def create_machinery(record: MachineryRecord):
    data = record.model_dump()

    if db.machinery.find_one({"id": data["id"]}):
        raise HTTPException(
            status_code=409,
            detail="Machinery ID already exists"
        )

    if data["site"] != "Unassigned":
        site_id = data["site"].split(" · ")[0]
        if not db.extraction_sites.find_one({"site_id": site_id}):
            raise HTTPException(
                status_code=400,
                detail="Assigned extraction site does not exist"
            )

    data["created_at"] = datetime.now(timezone.utc)

    db.machinery.insert_one(data)

    data.pop("_id", None)
    data.pop("created_at", None)

    return {
        "message": "Machinery added successfully",
        "machinery": data
    }


@router.put("/{equipment_id}")
def update_machinery(
    equipment_id: str,
    record: MachineryRecord
):
    data = record.model_dump()

    if equipment_id != data["id"]:
        raise HTTPException(
            status_code=400,
            detail="Equipment ID cannot be changed"
        )

    if data["site"] != "Unassigned":
        site_id = data["site"].split(maxsplit=1)[0]
        if not db.extraction_sites.find_one({"site_id": site_id}):
            raise HTTPException(
                status_code=400,
                detail="Assigned extraction site does not exist"
            )

    result = db.machinery.update_one(
        {"id": equipment_id},
        {"$set": data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Machinery not found"
        )

    return {
        "message": "Machinery updated successfully",
        "machinery": data
    }


@router.patch("/{equipment_id}/status")
def update_machinery_status(
    equipment_id: str,
    status: str
):
    if status not in ALLOWED_MACHINERY_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid machinery status"
        )

    result = db.machinery.update_one(
        {"id": equipment_id},
        {"$set": {"status": status}}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Machinery not found"
        )

    return {"message": "Machinery status updated"}