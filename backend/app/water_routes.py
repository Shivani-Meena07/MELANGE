from datetime import datetime, timezone
from typing import Literal, get_args

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.database import db


router = APIRouter(
    prefix="/api/water-reserves",
    tags=["Water Reserves"]
)


AllocationStatus = Literal["Active", "Planned", "Restricted"]
ALLOWED_ALLOCATION_STATUSES = get_args(AllocationStatus)


DEFAULT_SUMMARY = {
    "total": 12400,
    "available": 4680,
    "reserved": 7720,
    "consumedToday": 1840,
    "dailyRate": 1840,
    "warningThreshold": 5000,
}

DEFAULT_ALLOCATIONS = [
    {
        "id": "WAL-031",
        "site": "SP-742 · Northern Dunes",
        "allocated": 2600,
        "consumed": 1480,
        "status": "Active",
    },
    {
        "id": "WAL-032",
        "site": "SP-615 · Eastern Basin",
        "allocated": 1900,
        "consumed": 1320,
        "status": "Active",
    },
    {
        "id": "WAL-033",
        "site": "SP-510 · Central Basin",
        "allocated": 1700,
        "consumed": 1120,
        "status": "Active",
    },
    {
        "id": "WAL-034",
        "site": "SP-118 · Obsidian Shelf",
        "allocated": 1000,
        "consumed": 520,
        "status": "Active",
    },
    {
        "id": "WAL-035",
        "site": "SP-389 · Southern Ridge",
        "allocated": 520,
        "consumed": 160,
        "status": "Planned",
    },
]

DEFAULT_TANKS = [
    {
        "id": "TK-ND-01",
        "name": "North Cistern",
        "region": "Northern Dunes",
        "capacity": 6000,
        "volume": 4800,
        "status": "Stable",
    },
    {
        "id": "TK-EB-02",
        "name": "Basin Reservoir",
        "region": "Eastern Basin",
        "capacity": 4000,
        "volume": 3000,
        "status": "Stable",
    },
    {
        "id": "TK-CB-03",
        "name": "Central Condenser",
        "region": "Central Basin",
        "capacity": 5000,
        "volume": 4600,
        "status": "Watch",
    },
]


class WaterReserve(BaseModel):
    total: float = Field(ge=0)
    available: float = Field(ge=0)
    reserved: float = Field(ge=0)
    consumedToday: float = Field(ge=0)
    dailyRate: float = Field(gt=0)
    warningThreshold: float = Field(ge=0)


class WaterAllocation(BaseModel):
    id: str
    site: str
    allocated: float = Field(ge=0)
    consumed: float = Field(ge=0)
    status: AllocationStatus = "Planned"


def ensure_water_data():
    if not db.water_reserves.find_one({"_id": "main"}):
        db.water_reserves.insert_one({
            "_id": "main",
            **DEFAULT_SUMMARY,
        })

    if db.water_allocations.count_documents({}) == 0:
        db.water_allocations.insert_many(DEFAULT_ALLOCATIONS)

    if db.water_tanks.count_documents({}) == 0:
        db.water_tanks.insert_many(DEFAULT_TANKS)

def validate_extraction_site(site):
    site_id = site.split(maxsplit=1)[0]

    if not db.extraction_sites.find_one({"site_id": site_id}):
        raise HTTPException(
            status_code=400,
            detail="Assigned extraction site does not exist")
@router.get("/summary")
def get_water_summary():
    ensure_water_data()

    return db.water_reserves.find_one(
        {"_id": "main"},
        {"_id": 0}
    )

@router.put("/summary")
def update_water_summary(record: WaterReserve):
    ensure_water_data()

    data = record.model_dump()

    if data["available"] + data["reserved"] > data["total"]:
        raise HTTPException(
            status_code=400,
            detail="Available and reserved water cannot exceed total capacity"
        )

    if data["consumedToday"] > data["total"]:
        raise HTTPException(
            status_code=400,
            detail="Consumed water cannot exceed total capacity"
        )

    db.water_reserves.update_one(
        {"_id": "main"},
        {"$set": {
            **data,
            "updated_at": datetime.now(timezone.utc),
        }}
    )

    return {
        "message": "Water reserves updated successfully",
        "reserves": data,
    }


@router.get("/allocations")
def get_water_allocations():
    ensure_water_data()

    return list(
        db.water_allocations.find({}, {"_id": 0})
    )


@router.get("/allocations/{allocation_id}")
def get_water_allocation(allocation_id: str):
    ensure_water_data()

    record = db.water_allocations.find_one(
        {"id": allocation_id},
        {"_id": 0}
    )

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Water allocation not found"
        )

    return record


@router.post("/allocations")
def create_water_allocation(record: WaterAllocation):
    ensure_water_data()

    data = record.model_dump()
    validate_extraction_site(data["site"])
    site_id = data["site"].split(maxsplit=1)[0]

    if db.water_allocations.find_one({"id": data["id"]}):
        raise HTTPException(
            status_code=409,
            detail="Water allocation ID already exists"
        )

    if data["consumed"] > data["allocated"]:
        raise HTTPException(
            status_code=400,
            detail="Consumed water cannot exceed allocated water"
        )

    data["created_at"] = datetime.now(timezone.utc)

    db.water_allocations.insert_one(data)

    data.pop("_id", None)
    data.pop("created_at", None)

    return {
        "message": "Water allocation created successfully",
        "allocation": data,
    }


@router.put("/allocations/{allocation_id}")
def update_water_allocation(
    allocation_id: str,
    record: WaterAllocation
):
    ensure_water_data()

    data = record.model_dump()
    validate_extraction_site(data["site"])

    if allocation_id != data["id"]:
        raise HTTPException(
            status_code=400,
            detail="Allocation ID cannot be changed"
        )

    if data["consumed"] > data["allocated"]:
        raise HTTPException(
            status_code=400,
            detail="Consumed water cannot exceed allocated water"
        )

    result = db.water_allocations.update_one(
        {"id": allocation_id},
        {"$set": data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Water allocation not found"
        )

    return {
        "message": "Water allocation updated successfully",
        "allocation": data,
    }


@router.patch("/allocations/{allocation_id}/status")
def update_allocation_status(
    allocation_id: str,
    status: str
):
    ensure_water_data()

    if status not in ALLOWED_ALLOCATION_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid allocation status"
        )

    result = db.water_allocations.update_one(
        {"id": allocation_id},
        {"$set": {"status": status}}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Water allocation not found"
        )

    return {
        "message": "Water allocation status updated successfully"
    }


@router.get("/tanks")
def get_water_tanks():
    ensure_water_data()

    return list(
        db.water_tanks.find({}, {"_id": 0})
    )
