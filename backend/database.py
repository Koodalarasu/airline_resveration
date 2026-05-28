import sqlite3
import os

DB_NAME = "airline.db"

def get_connection():
    db_path = os.path.join(os.path.dirname(__file__), DB_NAME) if os.path.dirname(__file__) else DB_NAME
    return sqlite3.connect(db_path)

def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    # Create users table
    cursor.execute('''CREATE TABLE IF NOT EXISTS users (
        username TEXT PRIMARY KEY,
        password TEXT,
        miles_balance INTEGER DEFAULT 1000,
        email TEXT,
        phone TEXT,
        passport TEXT,
        nationality TEXT,
        default_meal TEXT DEFAULT 'Standard',
        default_seat_pref TEXT DEFAULT 'Window'
    )''')

    # Create flights table
    cursor.execute('''CREATE TABLE IF NOT EXISTS flights (
        flight_number TEXT PRIMARY KEY,
        origin TEXT,
        destination TEXT,
        departure_time TEXT,
        seats_available INTEGER,
        status TEXT DEFAULT 'On Time',
        price INTEGER DEFAULT 350
    )''')

    # Create passengers table
    cursor.execute('''CREATE TABLE IF NOT EXISTS passengers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        flight_number TEXT,
        passenger_name TEXT,
        pnr TEXT,
        seat_number TEXT,
        cabin_class TEXT,
        meal_preference TEXT DEFAULT 'Standard',
        baggage_allowance TEXT DEFAULT '15kg Cabin',
        lounge_access INTEGER DEFAULT 0,
        priority_boarding INTEGER DEFAULT 0,
        promo_code TEXT,
        carbon_offset INTEGER DEFAULT 0,
        bid_amount INTEGER DEFAULT 0,
        bid_status TEXT DEFAULT 'None',
        fare_locked INTEGER DEFAULT 0,
        fare_lock_expiry TEXT,
        review_rating INTEGER DEFAULT 0,
        review_comment TEXT,
        FOREIGN KEY(flight_number) REFERENCES flights(flight_number)
    )''')

    # Create notifications table
    cursor.execute('''CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        message TEXT,
        timestamp TEXT,
        read INTEGER DEFAULT 0
    )''')

    # Migration steps to add new columns if upgrading from old database files
    columns_to_add = {
        "users": [
            ("miles_balance", "INTEGER DEFAULT 1000"),
            ("email", "TEXT"),
            ("phone", "TEXT"),
            ("passport", "TEXT"),
            ("nationality", "TEXT"),
            ("default_meal", "TEXT DEFAULT 'Standard'"),
            ("default_seat_pref", "TEXT DEFAULT 'Window'")
        ],
        "flights": [
            ("status", "TEXT DEFAULT 'On Time'"),
            ("price", "INTEGER DEFAULT 350")
        ],
        "passengers": [
            ("pnr", "TEXT"),
            ("seat_number", "TEXT"),
            ("cabin_class", "TEXT"),
            ("meal_preference", "TEXT DEFAULT 'Standard'"),
            ("baggage_allowance", "TEXT DEFAULT '15kg Cabin'"),
            ("lounge_access", "INTEGER DEFAULT 0"),
            ("priority_boarding", "INTEGER DEFAULT 0"),
            ("promo_code", "TEXT"),
            ("carbon_offset", "INTEGER DEFAULT 0"),
            ("bid_amount", "INTEGER DEFAULT 0"),
            ("bid_status", "TEXT DEFAULT 'None'"),
            ("fare_locked", "INTEGER DEFAULT 0"),
            ("fare_lock_expiry", "TEXT"),
            ("review_rating", "INTEGER DEFAULT 0"),
            ("review_comment", "TEXT")
        ]
    }

    for table, cols in columns_to_add.items():
        for col_name, col_def in cols:
            try:
                cursor.execute(f"ALTER TABLE {table} ADD COLUMN {col_name} {col_def}")
            except sqlite3.OperationalError:
                pass  # Already exists

    conn.commit()

    # ================= DATABASE SEEDING =================
    # Check if we have any flights. If not, seed them.
    cursor.execute("SELECT COUNT(*) FROM flights")
    if cursor.fetchone()[0] == 0:
        flights_seed = [
            ("AS-101", "New York (JFK)", "London (LHR)", "2026-06-10 08:30", 117, "On Time", 450),
            ("AS-102", "London (LHR)", "Tokyo (HND)", "2026-06-11 13:15", 108, "On Time", 850),
            ("AS-201", "Paris (CDG)", "Dubai (DXB)", "2026-06-12 21:00", 139, "On Time", 620),
            ("AS-202", "Dubai (DXB)", "Singapore (SIN)", "2026-06-13 10:45", 95, "Delayed", 550),
            ("AS-301", "Singapore (SIN)", "Sydney (SYD)", "2026-06-14 23:30", 115, "Boarding", 720),
            ("AS-302", "Sydney (SYD)", "Los Angeles (LAX)", "2026-06-15 15:00", 80, "On Time", 950),
            ("AS-401", "Los Angeles (LAX)", "New York (JFK)", "2026-06-16 09:00", 150, "On Time", 250),
            ("AS-501", "Tokyo (HND)", "Honolulu (HNL)", "2026-06-17 19:20", 130, "Cancelled", 680)
        ]
        cursor.executemany("""
            INSERT INTO flights (flight_number, origin, destination, departure_time, seats_available, status, price)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, flights_seed)

    # Seed default users if empty
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        import hashlib
        def hash_pw(pw):
            return hashlib.sha256(pw.encode()).hexdigest()
        users_seed = [
            ("admin", hash_pw("admin"), 5000, "admin@aerosync.com", "+1-555-0199", "A0000000", "Global", "Standard", "Aisle"),
            ("koodal1", hash_pw("koodal1"), 3500, "koodal@mail.com", "+91-9876543210", "Z9876543", "Indian", "Vegetarian", "Window"),
            ("guest", hash_pw("guest"), 1000, "guest@mail.com", "+1-555-0100", "G1111111", "American", "Standard", "Window")
        ]
        cursor.executemany("""
            INSERT INTO users (username, password, miles_balance, email, phone, passport, nationality, default_meal, default_seat_pref)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, users_seed)

    # Seed default bookings if empty
    cursor.execute("SELECT COUNT(*) FROM passengers")
    if cursor.fetchone()[0] == 0:
        bookings_seed = [
            # Flight AS-101 bookings
            ("AS-101", "admin", "AE-B1A2", "1A", "First Class", "Vegan", "25kg Checked", 1, 1, "WELCOME10", 1, 0, "None", 0, None, 5, "Outstanding service and luxurious legroom!"),
            ("AS-101", "koodal1", "AE-C3D4", "4B", "Economy", "Standard", "15kg Cabin", 0, 0, None, 0, 500, "Pending", 0, None, 0, None),
            ("AS-101", "Sarah Connor", "AE-M7N8", "5C", "Economy", "Gluten-Free", "25kg Checked", 0, 1, None, 0, 0, "None", 0, None, 4, "Smooth flight, meal was good but delayed."),
            # Flight AS-102 bookings
            ("AS-102", "admin", "AE-X5Y6", "2B", "First Class", "Kosher", "40kg Heavy Checked", 1, 1, None, 1, 0, "None", 0, None, 5, "Extremely quiet cabin. Slept all flight!"),
            ("AS-102", "John Doe", "AE-J1K2", "6A", "Economy", "Standard", "15kg Cabin", 0, 0, "WELCOME50", 0, 0, "None", 0, None, 3, "Decent journey, standard service."),
            # Flight AS-201 bookings
            ("AS-201", "koodal1", "AE-K8L9", "3A", "Economy", "Vegetarian", "40kg Heavy Checked", 1, 0, None, 0, 0, "None", 0, None, 0, None)
        ]
        cursor.executemany("""
            INSERT INTO passengers (flight_number, passenger_name, pnr, seat_number, cabin_class, meal_preference, baggage_allowance, lounge_access, priority_boarding, promo_code, carbon_offset, bid_amount, bid_status, fare_locked, fare_lock_expiry, review_rating, review_comment)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, bookings_seed)

    # Seed default notifications if empty
    cursor.execute("SELECT COUNT(*) FROM notifications")
    if cursor.fetchone()[0] == 0:
        notifs_seed = [
            ("koodal1", "Welcome to AeroSync Elite Program! You have been credited with 1,000 welcome miles.", "2026-05-28 14:15", 0),
            ("koodal1", "Your flight AS-202 status updated: Delayed by 30 mins due to weather conditions.", "2026-05-28 14:22", 0),
            ("admin", "Alert: Flight AS-501 has been Cancelled.", "2026-05-28 14:00", 0),
            ("koodal1", "Congratulations! You have reached Silver Tier. Unlock new rewards store benefits.", "2026-05-28 15:30", 0)
        ]
        cursor.executemany("""
            INSERT INTO notifications (username, message, timestamp, read)
            VALUES (?, ?, ?, ?)
        """, notifs_seed)

    conn.commit()
    conn.close()


