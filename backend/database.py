import os
from pathlib import Path
from sqlalchemy import create_engine, MetaData, text

# Allow tests to override the DB path via environment variable
DB_PATH = os.environ.get("DB_PATH", str(Path(__file__).parent.parent / "data" / "shop.db"))
os.makedirs(Path(DB_PATH).parent, exist_ok=True)

engine = create_engine(f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False})
metadata = MetaData()


def get_engine():
    return engine


def get_connection():
    return engine.connect()
