import os
import tempfile
import pytest
from sqlalchemy import create_engine
from fastapi.testclient import TestClient


@pytest.fixture(scope="function")
def test_db(tmp_path):
    """Create a fresh SQLite DB for each test."""
    db_file = tmp_path / "test.db"
    db_url = f"sqlite:///{db_file}"
    # Patch environment so app uses this DB
    os.environ["DB_PATH"] = str(db_file)
    yield db_url
    # Cleanup
    if "DB_PATH" in os.environ:
        del os.environ["DB_PATH"]


@pytest.fixture(scope="function")
def client(test_db):
    """FastAPI test client with fresh seeded DB."""
    # Re-import app after env is set so it picks up the new DB_PATH
    import importlib
    import backend.database as db_module
    import backend.main as main_module

    # Reload modules to pick up new DB_PATH
    importlib.reload(db_module)
    importlib.reload(main_module)

    from backend.main import app, init_db
    init_db()

    with TestClient(app) as c:
        yield c
