import hashlib
from database import get_connection

def signup():
    username = input("Choose a username: ")
    password = input("Choose a password: ")

    hashed = hashlib.sha256(password.encode()).hexdigest()

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT username FROM users WHERE username = ?", (username,))
    if cursor.fetchone():
        print("Username already exists.")
    else:
        cursor.execute("INSERT INTO users (username, password) VALUES (?, ?)", (username, hashed))
        conn.commit()
        print("Signup successful!")

    conn.close()

def login():
    username = input("Enter username: ")
    password = input("Enter password: ")
    hashed = hashlib.sha256(password.encode()).hexdigest()

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM users WHERE username = ? AND password = ?", (username, hashed))
    result = cursor.fetchone()
    conn.close()

    if result:
        print("Login successful!")
        return True
    else:
        print("Login failed.")
        return False

def api_signup(username, password):
    if not username or not password:
        return False, "Username and password cannot be empty."

    hashed = hashlib.sha256(password.encode()).hexdigest()

    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT username FROM users WHERE username = ?", (username,))
        if cursor.fetchone():
            return False, "Username already exists."
        else:
            cursor.execute("INSERT INTO users (username, password) VALUES (?, ?)", (username, hashed))
            conn.commit()
            return True, "Signup successful!"
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_login(username, password):
    if not username or not password:
        return False, "Username and password cannot be empty."

    hashed = hashlib.sha256(password.encode()).hexdigest()

    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT * FROM users WHERE username = ? AND password = ?", (username, hashed))
        result = cursor.fetchone()
        if result:
            return True, "Login successful!"
        else:
            return False, "Invalid username or password."
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

