import mongomock
import pytest
from fastapi.testclient import TestClient

from app import database

test_client = mongomock.MongoClient()
database.db = test_client["melange_test"]

from app.main import app


@pytest.fixture
def client():
    for collection_name in database.db.list_collection_names():
        database.db[collection_name].drop()
    database.db.extraction_sites.insert_one({
    "site_id": "SP-615",
    "region_id": "EB",
    "region_name": "Eastern Basin"
})

    with TestClient(app) as test_client:
        yield test_client
