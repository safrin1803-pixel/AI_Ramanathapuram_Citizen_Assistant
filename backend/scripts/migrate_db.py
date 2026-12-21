import sqlite3
import os
from app.database import SessionLocal
from app.services.ingestion_service import seed_verified_data

db_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "citizen_assistant.db")
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

tables_to_check = {
    "disaster_alerts": "Ramanathapuram",
    "emergency_contacts": "Ramanathapuram",
    "grievance_routes": "All",
    "departments": "Ramanathapuram"
}

for table, default_val in tables_to_check.items():
    cursor.execute(f"PRAGMA table_info({table})")
    cols = [row[1] for row in cursor.fetchall()]
    if "district" not in cols:
        print(f"Adding district column to {table}...")
        cursor.execute(f"ALTER TABLE {table} ADD COLUMN district VARCHAR(100) DEFAULT '{default_val}'")
    else:
        print(f"{table} already has district column.")

conn.commit()
conn.close()

# Now seed the verified data
db = SessionLocal()
try:
    counts = seed_verified_data(db)
    print("Seed results:", counts)
finally:
    db.close()

print("Database migration and seed complete.")
