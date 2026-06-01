import os
import json
import time
from datetime import datetime
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure

class JSONCollectionFallback:
    """
    A lightweight, robust in-memory & file-persisted collection simulator.
    Mimics basic MongoDB collection queries (find, find_one, insert_one, update_one, delete_one, count_documents).
    """
    def __init__(self, db_path, collection_name):
        self.filepath = os.path.join(db_path, f"{collection_name}.json")
        self.collection_name = collection_name
        self._ensure_file_exists()

    def _ensure_file_exists(self):
        os.makedirs(os.path.dirname(self.filepath), exist_ok=True)
        if not os.path.exists(self.filepath):
            with open(self.filepath, "w") as f:
                json.dump([], f)

    def _read_data(self):
        try:
            with open(self.filepath, "r") as f:
                return json.load(f)
        except Exception:
            return []

    def _write_data(self, data):
        try:
            with open(self.filepath, "w") as f:
                json.dump(data, f, indent=2, default=str)
        except Exception as e:
            print(f"Error writing to local JSON DB: {e}")

    def find(self, query=None, sort=None):
        data = self._read_data()
        results = []
        
        # Simple match check
        for doc in data:
            match = True
            if query:
                for k, v in query.items():
                    if k == "_id" or k == "id" or k == "ticket_id" or k == "visit_id":
                        if str(doc.get(k)) != str(v):
                            match = False
                            break
                    elif doc.get(k) != v:
                        match = False
                        break
            if match:
                results.append(doc)

        if sort:
            # Simple sort (supporting standard format, e.g. [('created_at', -1)])
            key, direction = sort[0]
            reverse = True if direction == -1 else False
            try:
                results.sort(key=lambda x: x.get(key, ""), reverse=reverse)
            except Exception:
                pass
                
        return results

    def find_one(self, query=None):
        results = self.find(query)
        return results[0] if results else None

    def insert_one(self, document):
        data = self._read_data()
        
        # Ensure _id is present (cast it to string or create one)
        if "_id" not in document:
            document["_id"] = str(int(time.time() * 1000))
        
        data.append(document)
        self._write_data(data)
        return type('InsertOneResult', (object,), {'inserted_id': document["_id"]})()

    def update_one(self, query, update):
        data = self._read_data()
        matched_doc = None
        
        # Find doc to update
        for doc in data:
            match = True
            for k, v in query.items():
                if k == "_id" or k == "id" or k == "ticket_id" or k == "visit_id":
                    if str(doc.get(k)) != str(v):
                        match = False
                        break
                elif doc.get(k) != v:
                    match = False
                    break
            if match:
                matched_doc = doc
                break

        if not matched_doc:
            return type('UpdateResult', (object,), {'modified_count': 0})()

        # Extract update operators (supports basic $set)
        if "$set" in update:
            for k, v in update["$set"].items():
                matched_doc[k] = v
                
        self._write_data(data)
        return type('UpdateResult', (object,), {'modified_count': 1})()

    def delete_one(self, query):
        data = self._read_data()
        initial_len = len(data)
        
        updated_data = []
        deleted = False
        for doc in data:
            match = True
            for k, v in query.items():
                if k == "_id" or k == "id" or k == "ticket_id" or k == "visit_id":
                    if str(doc.get(k)) != str(v):
                        match = False
                        break
                elif doc.get(k) != v:
                    match = False
                    break
            if match and not deleted:
                deleted = True
                continue
            updated_data.append(doc)

        self._write_data(updated_data)
        modified = initial_len - len(updated_data)
        return type('DeleteResult', (object,), {'deleted_count': modified})()

    def count_documents(self, query=None):
        return len(self.find(query))


class DatabaseManager:
    def __init__(self):
        self.is_mongodb = False
        self.client = None
        self.db = None
        self.data_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
        
        # Read parameters
        db_url = os.environ.get("DATABASE_URL", "mongodb://localhost:27017")
        db_name = "nature_tek_solar"
        
        try:
            # Set a low timeout so we don't hang if Mongo isn't running
            self.client = MongoClient(db_url, serverSelectionTimeoutMS=2000)
            # Trigger server selection to verify connection
            self.client.server_info() 
            self.db = self.client[db_name]
            self.is_mongodb = True
            print("Successfully connected to MongoDB server!")
        except (ConnectionFailure, Exception) as e:
            print(f"MongoDB connection failed ({e}). Reverting to Local JSON File DB Engine at {self.data_dir}")
            self.is_mongodb = False
            self.db = None

    def get_collection(self, collection_name):
        if self.is_mongodb:
            return self.db[collection_name]
        else:
            return JSONCollectionFallback(self.data_dir, collection_name)

# Global database manager instance
db_manager = DatabaseManager()

# Collections handles
customers = db_manager.get_collection("customers")
tickets = db_manager.get_collection("tickets")
visits = db_manager.get_collection("visits")
knowledge_base = db_manager.get_collection("knowledge_base")
conversations = db_manager.get_collection("conversations")
analytics = db_manager.get_collection("analytics")

def seed_database():
    """Seed initial data like Knowledge Base, Default Admin, and Tickets."""
    import bcrypt

    # 1. Seed Knowledge Base
    if knowledge_base.count_documents({}) == 0:
        initial_kb = [
            {
                "_id": "kb_1",
                "category": "Inverter Issues",
                "problem": "Inverter displays red fault light or code grid-sync-error",
                "solution": "1. Check external AC and DC circuit breakers. Confirm they are ON. 2. Ensure inverter ventilation is clear. 3. Safely cycle the system power: Turn off AC isolator, turn off DC isolator. Wait 5 minutes for capacitor discharge, then turn them ON in reverse order (DC first, then AC).",
                "keywords": "inverter, fault, red light, grid error, sync, restart",
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "_id": "kb_2",
                "category": "Battery Issues",
                "problem": "Battery not charging or discharging past reserve threshold limit",
                "solution": "1. Open Battery Management System (BMS) dashboard to inspect temperatures. 2. Verify settings in the hybrid inverter. Check that backup mode is set to 'Self-Consumption' or 'Backup Only'. 3. Check communication cables between battery pack and hybrid inverter. 4. Cycle charge calibration to 100% to calibrate state of charge (SOC) parameters.",
                "keywords": "battery, charge, reserve, threshold, discharge, soc, bms",
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "_id": "kb_3",
                "category": "Low Power Output",
                "problem": "Solar panels generating low power output or below expected efficiency",
                "solution": "1. Inspect arrays for active shading (trees, chimneys) during high sun (10 AM - 2 PM). 2. Visually inspect solar panel faces. Clean off dust, sand, pollen, or bird droppings. 3. Review telemetry charts to compare actual yield with daily forecast. 4. Verify that string voltage matches designed rating.",
                "keywords": "low power, panels, dust, efficiency, yield, shading, string voltage",
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "_id": "kb_4",
                "category": "Connectivity Problems",
                "problem": "Monitoring gateway dashboard offline or cellular signal weak",
                "solution": "1. Confirm the telemetry gateway logger has power and status lights are active. 2. If Wi-Fi signal (RSSI) is below -80 dBm, reboot the router or move it closer. 3. Soft reboot the gateway using its hardware reset button or USB power cycle. 4. Re-sync wireless credentials if you recently changed your router.",
                "keywords": "offline, connection, wifi, signal, data logger, telemetry, cell",
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "_id": "kb_5",
                "category": "Wiring Faults",
                "problem": "Ground leakage fault alert or low isolation resistance (RISO)",
                "solution": "1. Log into your monitoring app and identify if the fault is isolation or ground based. 2. Visually inspect exposed cabling runs on roof racking for signs of rodent bites or cable wear. 3. Inspect combining boxes for thermal expansion or moisture. 4. WARNING: Do NOT touch raw wires. Contact a certified Nature Tek technician immediately to resolve string hazards.",
                "keywords": "wiring, ground fault, insulation, leakage, riso, wires, rats",
                "created_at": datetime.utcnow().isoformat()
            }
        ]
        for kb in initial_kb:
            knowledge_base.insert_one(kb)
        print("Knowledge base seeded successfully!")

    # 2. Seed Default Admin
    admin_email = "admin@naturetek.com"
    if customers.count_documents({"email": admin_email}) == 0:
        hashed_password = bcrypt.hashpw("admin123".encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        admin_doc = {
            "_id": "admin_user_01",
            "name": "Nature Tek Solar Administrator",
            "email": admin_email,
            "phone": "1800-555-SOLAR",
            "address": "Nature Tek Headquarters, Solar City, CA",
            "installation_date": "2024-01-01",
            "warranty_status": "Active",
            "password_hash": hashed_password,
            "role": "admin",
            "created_at": datetime.utcnow().isoformat()
        }
        customers.insert_one(admin_doc)
        print("Default Admin seeded successfully!")

    # 3. Seed Default Customer
    customer_email = "solar.user@example.com"
    if customers.count_documents({"email": customer_email}) == 0:
        hashed_password = bcrypt.hashpw("solar123".encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        customer_doc = {
            "_id": "customer_user_01",
            "name": "Alex Mercer",
            "email": customer_email,
            "phone": "555-0199",
            "address": "742 Evergreen Terrace, Springfield, CA 90210",
            "installation_date": "2024-03-15",
            "warranty_status": "Active",
            "password_hash": hashed_password,
            "role": "customer",
            "created_at": datetime.utcnow().isoformat()
        }
        customers.insert_one(customer_doc)
        print("Default Customer seeded successfully!")

    # 4. Seed Standard Tickets
    if tickets.count_documents({}) == 0:
        initial_tickets = [
            {
                "_id": "ticket_101",
                "ticket_id": "TKT-101",
                "customer_id": "customer_user_01",
                "issue_type": "Low Power Output",
                "description": "My panel production has dropped by 40% over the last week. The panels seem dusty, but the inverter is not reporting any grid fault.",
                "status": "Open",
                "priority": "High",
                "created_at": datetime.utcnow().isoformat(),
                "assigned_to": "None",
                "remarks": ""
            },
            {
                "_id": "ticket_102",
                "ticket_id": "TKT-102",
                "customer_id": "customer_user_01",
                "issue_type": "Connectivity Problems",
                "description": "The local Wi-Fi gateway went offline after I upgraded my internet router. Need help syncing credentials.",
                "status": "In Progress",
                "priority": "Normal",
                "created_at": datetime.utcnow().isoformat(),
                "assigned_to": "Bob Vance",
                "remarks": "Assigned technician for telephone support."
            }
        ]
        for t in initial_tickets:
            tickets.insert_one(t)
        print("Default Tickets seeded successfully!")

    # 5. Seed Technician Visits
    if visits.count_documents({}) == 0:
        initial_visits = [
            {
                "_id": "visit_201",
                "visit_id": "VIS-201",
                "customer_id": "customer_user_01",
                "technician_name": "Bob Vance",
                "visit_date": datetime.utcnow().strftime('%Y-%m-%d'),
                "visit_time": "14:00",
                "status": "Approved"
            }
        ]
        for v in initial_visits:
            visits.insert_one(v)
        print("Default Visits seeded successfully!")

    # 6. Seed Analytics
    if analytics.count_documents({}) == 0:
        analytics_summary = {
            "_id": "analytics_summary",
            "total_conversations": 42,
            "avg_resolution_time": "3.5 hrs",
            "escalation_rate": "15%",
            "most_frequent_issues": [
                {"name": "Low Power Output", "count": 18},
                {"name": "Inverter Issues", "count": 12},
                {"name": "Connectivity Problems", "count": 8},
                {"name": "Battery Issues", "count": 4}
            ],
            "customer_satisfaction": 4.6
        }
        analytics.insert_one(analytics_summary)
        print("Analytics seeded successfully!")

# Run database seed upon load
seed_database()
