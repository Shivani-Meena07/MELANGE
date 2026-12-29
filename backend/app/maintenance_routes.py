
from datetime import datetime, timezone
from typing import Literal, get_args

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.database import db


router = APIRouter(
    prefix="/api/maintenance",
    tags=["Maintenance"]
)


MaintenanceStatus = Literal[
    "Scheduled",
    "In Progress",
    "Completed",
    "Overdue",
]
ALLOWED_MAINTENANCE_STATUSES = get_args(MaintenanceStatus)


class MaintenanceRecord(BaseModel):
    id: str
    equipmentId: str
    equipmentName: str
    type: str
    scheduled: str
    priority: str = "Standard"
    technician: str
    status: MaintenanceStatus = "Scheduled"


@router.get("/")
def get_maintenance_records():
    return list(
        db.maintenance_records.find({}, {"_id": 0})
    )


@router.get("/{maintenance_id}")
def get_maintenance_record(maintenance_id: str):
    record = db.maintenance_records.find_one(
        {"id": maintenance_id},
        {"_id": 0}
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Maintenance record not found"
        )

    return record


@router.post("/")
def create_maintenance_record(record: MaintenanceRecord):
    data = record.model_dump()

    if db.maintenance_records.find_one({"id": data["id"]}):
        raise HTTPException(
            status_code=409,
            detail="Maintenance ID already exists"
        )

    equipment = db.machinery.find_one(
        {"id": data["equipmentId"]}
    )

    if not equipment:
        raise HTTPException(
            status_code=400,
            detail="Equipment does not exist"
        )

    data["equipmentName"] = equipment["name"]
    data["created_at"] = datetime.now(timezone.utc)

    db.maintenance_records.insert_one(data)

    data.pop("_id", None)
    data.pop("created_at", None)

    return {
        "message": "Maintenance record created successfully",
        "maintenance": data
    }


@router.put("/{maintenance_id}")
def update_maintenance_record(
    maintenance_id: str,
    record: MaintenanceRecord
):
    data = record.model_dump()

    if maintenance_id != data["id"]:
        raise HTTPException(
            status_code=400,
            detail="Maintenance ID cannot be changed"
        )

    equipment = db.machinery.find_one(
        {"id": data["equipmentId"]}
    )

    if not equipment:
        raise HTTPException(
            status_code=400,
            detail="Equipment does not exist"
        )

    data["equipmentName"] = equipment["name"]

    result = db.maintenance_records.update_one(
        {"id": maintenance_id},
        {"$set": data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Maintenance record not found"
        )

    return {
        "message": "Maintenance record updated successfully",
        "maintenance": data
    }


@router.patch("/{maintenance_id}/status")
def update_maintenance_status(
    maintenance_id: str,
    status: str
):
    if status not in ALLOWED_MAINTENANCE_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid maintenance status"
        )

    result = db.maintenance_records.update_one(
        {"id": maintenance_id},
        {"$set": {"status": status}}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Maintenance record not found"
        )

    return {
        "message": "Maintenance status updated successfully"
    }
