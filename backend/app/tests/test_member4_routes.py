import pytest


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_water_summary_get(client):
    response = client.get("/api/water-reserves/summary")
    assert response.status_code == 200
    assert "total" in response.json()


def test_water_summary_valid_update(client):
    payload = {
        "total": 14000,
        "available": 6000,
        "reserved": 7500,
        "consumedToday": 1800,
        "dailyRate": 1800,
        "warningThreshold": 5000
    }
    response = client.put("/api/water-reserves/summary", json=payload)
    assert response.status_code == 200


def test_water_summary_exceeds_capacity(client):
    payload = {
        "total": 1000,
        "available": 800,
        "reserved": 500,
        "consumedToday": 100,
        "dailyRate": 100,
        "warningThreshold": 100
    }
    response = client.put("/api/water-reserves/summary", json=payload)
    assert response.status_code == 400


def test_water_allocation_create(client):
    payload = {
        "id": "TEST-WAL-001",
        "site": "SP-615 - Eastern Basin",
        "allocated": 500,
        "consumed": 200,
        "status": "Active"
    }
    response = client.post("/api/water-reserves/allocations", json=payload)
    assert response.status_code == 200

def test_water_allocation_invalid_site(client):
    payload = {
        "id": "TEST-WAL-INVALID",
        "site": "SP-999 - Unknown Region",
        "allocated": 500,
        "consumed": 100,
        "status": "Active"
    }
    response = client.post("/api/water-reserves/allocations", json=payload)
    assert response.status_code == 400


def test_water_allocation_update_invalid_site(client):
    payload = {
        "id": "TEST-WAL-UPDATE",
        "site": "SP-615 - Eastern Basin",
        "allocated": 500,
        "consumed": 100,
        "status": "Active"
    }

    client.post("/api/water-reserves/allocations", json=payload)

    updated_payload = {
        **payload,
        "site": "SP-999 - Unknown Region"
    }

    response = client.put(
        "/api/water-reserves/allocations/TEST-WAL-UPDATE",
        json=updated_payload
    )
    assert response.status_code == 400


def test_water_allocation_duplicate(client):
    payload = {
        "id": "TEST-WAL-002",
        "site": "SP-615 - Eastern Basin",
        "allocated": 500,
        "consumed": 200,
        "status": "Active"
    }
    first = client.post("/api/water-reserves/allocations", json=payload)
    second = client.post("/api/water-reserves/allocations", json=payload)
    assert first.status_code == 200
    assert second.status_code == 409

def test_water_allocation_consumed_exceeds_allocated(client):
    payload = {
        "id": "TEST-WAL-003",
        "site": "SP-615 - Eastern Basin",
        "allocated": 300,
        "consumed": 500,
        "status": "Active"
    }
    response = client.post("/api/water-reserves/allocations", json=payload)
    assert response.status_code == 400


def test_water_allocation_not_found(client):
    response = client.get("/api/water-reserves/allocations/UNKNOWN")
    assert response.status_code == 404


def test_water_allocation_status_update(client):
    payload = {
        "id": "TEST-WAL-004",
        "site": "SP-615 - Eastern Basin",
        "allocated": 500,
        "consumed": 100,
        "status": "Active"
    }
    client.post("/api/water-reserves/allocations", json=payload)
    response = client.patch(
        "/api/water-reserves/allocations/TEST-WAL-004/status",
        params={"status": "Restricted"}
    )
    assert response.status_code == 200


def test_water_tanks(client):
    response = client.get("/api/water-reserves/tanks")
    assert response.status_code == 200
    assert len(response.json()) == 3


def test_machinery_create(client):
    payload = {
        "id": "TEST-MACH-001",
        "name": "Test Harvester",
        "type": "Spice Harvester",
        "site": "Unassigned",
        "status": "Operational",
        "utilization": 50,
        "condition": "Good",
        "lastMaintenance": "2026-12-01",
        "nextMaintenance": "2027-01-01"
    }
    response = client.post("/api/machinery/", json=payload)
    assert response.status_code == 200


def test_machinery_duplicate(client):
    payload = {
        "id": "TEST-MACH-002",
        "name": "Test Harvester",
        "type": "Spice Harvester",
        "site": "Unassigned",
        "status": "Operational",
        "utilization": 50,
        "condition": "Good",
        "lastMaintenance": "2026-12-01",
        "nextMaintenance": "2027-01-01"
    }
    first = client.post("/api/machinery/", json=payload)
    second = client.post("/api/machinery/", json=payload)
    assert first.status_code == 200
    assert second.status_code == 409


def test_machinery_invalid_utilization(client):
    payload = {
        "id": "TEST-MACH-003",
        "name": "Test Harvester",
        "type": "Spice Harvester",
        "utilization": 150,
        "lastMaintenance": "2026-12-01",
        "nextMaintenance": "2027-01-01"
    }
    response = client.post("/api/machinery/", json=payload)
    assert response.status_code == 422


def test_machinery_not_found(client):
    response = client.get("/api/machinery/UNKNOWN")
    assert response.status_code == 404


def test_machinery_invalid_site(client):
    payload = {
        "id": "TEST-MACH-004",
        "name": "Test Harvester",
        "type": "Spice Harvester",
        "site": "INVALID-SITE - Unknown",
        "lastMaintenance": "2026-12-01",
        "nextMaintenance": "2027-01-01"
    }
    response = client.post("/api/machinery/", json=payload)
    assert response.status_code == 400


def test_maintenance_requires_existing_equipment(client):
    payload = {
        "id": "TEST-MAINT-001",
        "equipmentId": "UNKNOWN",
        "equipmentName": "Unknown Equipment",
        "type": "Routine",
        "scheduled": "2027-01-01",
        "technician": "Test Technician"
    }
    response = client.post("/api/maintenance/", json=payload)
    assert response.status_code == 400


def test_maintenance_create(client):
    machinery = {
        "id": "TEST-MACH-005",
        "name": "Test Harvester",
        "type": "Spice Harvester",
        "site": "Unassigned",
        "lastMaintenance": "2026-12-01",
        "nextMaintenance": "2027-01-01"
    }
    client.post("/api/machinery/", json=machinery)

    maintenance = {
        "id": "TEST-MAINT-002",
        "equipmentId": "TEST-MACH-005",
        "equipmentName": "Incorrect Name",
        "type": "Routine",
        "scheduled": "2027-01-01",
        "technician": "Test Technician"
    }
    response = client.post("/api/maintenance/", json=maintenance)
    assert response.status_code == 200
    assert response.json()["maintenance"]["equipmentName"] == "Test Harvester"


def test_maintenance_not_found(client):
    response = client.get("/api/maintenance/UNKNOWN")
    assert response.status_code == 404


def test_maintenance_invalid_status(client):
    response = client.patch(
        "/api/maintenance/UNKNOWN/status",
        params={"status": "Invalid"}
    )
    assert response.status_code == 400


@pytest.mark.parametrize(
    ("path", "payload"),
    [
        (
            "/api/water-reserves/allocations",
            {
                "id": "TEST-WAL-INVALID-STATUS",
                "site": "SP-615 - Eastern Basin",
                "allocated": 500,
                "consumed": 100,
                "status": "NotAStatus",
            },
        ),
        (
            "/api/machinery/",
            {
                "id": "TEST-MACH-INVALID-STATUS",
                "name": "Test Harvester",
                "type": "Spice Harvester",
                "lastMaintenance": "2026-12-01",
                "nextMaintenance": "2027-01-01",
                "status": "NotAStatus",
            },
        ),
        (
            "/api/maintenance/",
            {
                "id": "TEST-MAINT-INVALID-STATUS",
                "equipmentId": "UNKNOWN",
                "equipmentName": "Unknown Equipment",
                "type": "Routine",
                "scheduled": "2027-01-01",
                "technician": "Test Technician",
                "status": "NotAStatus",
            },
        ),
    ],
    ids=("water-allocation", "machinery", "maintenance"),
)
def test_create_rejects_invalid_status(client, path, payload):
    response = client.post(path, json=payload)

    assert response.status_code == 422
    assert any(error["loc"][-1] == "status" for error in response.json()["detail"])


@pytest.mark.parametrize(
    ("path", "payload"),
    [
        (
            "/api/water-reserves/allocations/TEST-WAL-INVALID-STATUS",
            {
                "id": "TEST-WAL-INVALID-STATUS",
                "site": "SP-615 - Eastern Basin",
                "allocated": 500,
                "consumed": 100,
                "status": "NotAStatus",
            },
        ),
        (
            "/api/machinery/TEST-MACH-INVALID-STATUS",
            {
                "id": "TEST-MACH-INVALID-STATUS",
                "name": "Test Harvester",
                "type": "Spice Harvester",
                "lastMaintenance": "2026-12-01",
                "nextMaintenance": "2027-01-01",
                "status": "NotAStatus",
            },
        ),
        (
            "/api/maintenance/TEST-MAINT-INVALID-STATUS",
            {
                "id": "TEST-MAINT-INVALID-STATUS",
                "equipmentId": "UNKNOWN",
                "equipmentName": "Unknown Equipment",
                "type": "Routine",
                "scheduled": "2027-01-01",
                "technician": "Test Technician",
                "status": "NotAStatus",
            },
        ),
    ],
    ids=("water-allocation", "machinery", "maintenance"),
)
def test_put_rejects_invalid_status(client, path, payload):
    response = client.put(path, json=payload)

    assert response.status_code == 422
    assert any(error["loc"][-1] == "status" for error in response.json()["detail"])


@pytest.mark.parametrize(
    "path",
    [
        "/api/water-reserves/allocations/UNKNOWN/status",
        "/api/machinery/UNKNOWN/status",
        "/api/maintenance/UNKNOWN/status",
    ],
    ids=("water-allocation", "machinery", "maintenance"),
)
def test_status_patch_rejects_invalid_status(client, path):
    response = client.patch(path, params={"status": "NotAStatus"})

    assert response.status_code == 400
