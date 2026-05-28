import os
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from database import init_db
from auth import api_signup, api_login
import flights

# Serves React build folder if it exists, otherwise fallbacks to current folder
static_folder = '../frontend/dist' if os.path.exists('../frontend/dist') else '.'
app = Flask(__name__, static_folder=static_folder, static_url_path='')
# Enable CORS for all routes to prevent cross-origin issues
CORS(app)

# Ensure database is initialized on startup
init_db()

@app.route('/')
def index():
    if os.path.exists('../frontend/dist/index.html'):
        return send_from_directory('../frontend/dist', 'index.html')
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    if os.path.exists(os.path.join('../frontend/dist', path)):
        return send_from_directory('../frontend/dist', path)
    return send_from_directory('.', path)

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.json or {}
    username = data.get('username')
    password = data.get('password')
    
    success, message = api_signup(username, password)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json or {}
    username = data.get('username')
    password = data.get('password')
    
    success, message = api_login(username, password)
    
    user_info = {}
    if success:
        from database import get_connection
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT miles_balance, email, phone, passport, nationality, default_meal, default_seat_pref FROM users WHERE username = ?", (username,))
        row = cursor.fetchone()
        if row:
            user_info = {
                "miles_balance": row[0],
                "email": row[1] if row[1] else "",
                "phone": row[2] if row[2] else "",
                "passport": row[3] if row[3] else "",
                "nationality": row[4] if row[4] else "",
                "default_meal": row[5] if row[5] else "Standard",
                "default_seat_pref": row[6] if row[6] else "Window"
            }
        conn.close()
        
    return jsonify({
        "success": success,
        "message": message,
        "username": username if success else None,
        "user_info": user_info if success else None
    }), 200 if success else 401

@app.route('/api/users/profile', methods=['POST'])
def update_profile():
    data = request.json or {}
    username = data.get('username')
    email = data.get('email')
    phone = data.get('phone')
    passport = data.get('passport')
    nationality = data.get('nationality')
    default_meal = data.get('default_meal')
    default_seat_pref = data.get('default_seat_pref')
    
    success, message = flights.api_update_profile(username, email, phone, passport, nationality, default_meal, default_seat_pref)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/users/<username>/miles', methods=['GET'])
def get_user_miles(username):
    from database import get_connection
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT miles_balance, email, phone, passport, nationality, default_meal, default_seat_pref FROM users WHERE username = ?", (username,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return jsonify({
            "username": username,
            "miles_balance": row[0],
            "email": row[1] if row[1] else "",
            "phone": row[2] if row[2] else "",
            "passport": row[3] if row[3] else "",
            "nationality": row[4] if row[4] else "",
            "default_meal": row[5] if row[5] else "Standard",
            "default_seat_pref": row[6] if row[6] else "Window"
        }), 200
    return jsonify({"success": False, "message": "User not found"}), 404

@app.route('/api/flights', methods=['GET'])
def get_flights():
    flight_number = request.args.get('flight_number')
    origin = request.args.get('origin')
    destination = request.args.get('destination')
    
    if flight_number or origin or destination:
        results = flights.api_search_flights(flight_number, origin, destination)
    else:
        results = flights.api_get_all_flights()
        
    return jsonify(results), 200

@app.route('/api/flights', methods=['POST'])
def add_flight():
    data = request.json or {}
    flight_number = data.get('flight_number')
    origin = data.get('origin')
    destination = data.get('destination')
    departure_time = data.get('departure_time')
    status = data.get('status', 'On Time')
    try:
        seats_available = int(data.get('seats_available', 0))
    except ValueError:
        return jsonify({"success": False, "message": "Seats available must be an integer."}), 400
    try:
        price = int(data.get('price', 350))
    except ValueError:
        return jsonify({"success": False, "message": "Price must be an integer."}), 400
        
    success, message = flights.api_add_flight(flight_number, origin, destination, departure_time, seats_available, price, status)
    return jsonify({
        "success": success,
        "message": message
    }), 201 if success else 400

@app.route('/api/flights/<flight_number>/seats', methods=['GET'])
def get_flight_seats(flight_number):
    occupied_seats = flights.api_get_booked_seats(flight_number)
    return jsonify(occupied_seats), 200

@app.route('/api/flights/status', methods=['POST'])
def update_flight_status():
    data = request.json or {}
    flight_number = data.get('flight_number')
    status = data.get('status')
    
    success, message = flights.api_update_flight_status(flight_number, status)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/bookings', methods=['POST'])
def book_ticket():
    data = request.json or {}
    flight_number = data.get('flight_number')
    passenger_name = data.get('passenger_name')
    seat_number = data.get('seat_number')
    cabin_class = data.get('cabin_class')
    
    meal_preference = data.get('meal_preference', 'Standard')
    baggage_allowance = data.get('baggage_allowance', '15kg Cabin')
    lounge_access = int(data.get('lounge_access', 0))
    priority_boarding = int(data.get('priority_boarding', 0))
    promo_code = data.get('promo_code', None)
    carbon_offset = int(data.get('carbon_offset', 0))
    
    success, message = flights.api_book_ticket(
        flight_number, passenger_name, seat_number, cabin_class,
        meal_preference=meal_preference, baggage_allowance=baggage_allowance,
        lounge_access=lounge_access, priority_boarding=priority_boarding,
        promo_code=promo_code, carbon_offset=carbon_offset
    )
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/bookings/upgrade', methods=['POST'])
def upgrade_booking():
    data = request.json or {}
    pnr = data.get('pnr')
    upgrade_type = data.get('upgrade_type')
    username = data.get('username')
    
    success, message = flights.api_upgrade_booking(pnr, upgrade_type, username)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/bookings/change-seat', methods=['POST'])
def change_seat():
    data = request.json or {}
    pnr = data.get('pnr')
    new_seat_number = data.get('new_seat_number')
    
    success, message = flights.api_change_seat(pnr, new_seat_number)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/bookings/cancel', methods=['POST'])
def cancel_ticket():
    data = request.json or {}
    pnr = data.get('pnr')
    
    success, message = flights.api_cancel_ticket(pnr)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/bookings/<flight_number>', methods=['GET'])
def get_bookings(flight_number):
    passengers = flights.api_get_bookings(flight_number)
    return jsonify(passengers), 200

@app.route('/api/bookings/passenger/<passenger_name>', methods=['GET'])
def get_passenger_bookings(passenger_name):
    bookings = flights.api_get_passenger_bookings(passenger_name)
    return jsonify(bookings), 200

@app.route('/api/admin/analytics', methods=['GET'])
def get_analytics():
    data = flights.api_get_analytics()
    return jsonify(data), 200

@app.route('/api/admin/delete-flight', methods=['POST'])
def delete_flight():
    data = request.json or {}
    flight_number = data.get('flight_number')
    
    success, message = flights.api_delete_flight(flight_number)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/bookings/bid', methods=['POST'])
def place_upgrade_bid():
    data = request.json or {}
    pnr = data.get('pnr')
    bid_amount = data.get('bid_amount')
    username = data.get('username')
    
    success, message = flights.api_place_upgrade_bid(pnr, bid_amount, username)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/admin/bids', methods=['GET'])
def get_active_bids():
    data = flights.api_get_active_bids()
    return jsonify(data), 200

@app.route('/api/admin/bids/process', methods=['POST'])
def process_bid():
    data = request.json or {}
    pnr = data.get('pnr')
    action = data.get('action')
    
    success, message = flights.api_process_bid(pnr, action)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/bookings/review', methods=['POST'])
def submit_review():
    data = request.json or {}
    pnr = data.get('pnr')
    rating = data.get('rating')
    comment = data.get('comment', '')
    
    success, message = flights.api_submit_review(pnr, rating, comment)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/flights/<flight_number>/reviews', methods=['GET'])
def get_flight_reviews(flight_number):
    data = flights.api_get_flight_reviews(flight_number)
    return jsonify(data), 200

@app.route('/api/notifications', methods=['GET'])
def get_notifications():
    username = request.args.get('username')
    data = flights.api_get_notifications(username)
    return jsonify(data), 200

@app.route('/api/notifications/read', methods=['POST'])
def mark_notifications_read():
    data = request.json or {}
    username = data.get('username')
    
    success, message = flights.api_mark_notifications_read(username)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

@app.route('/api/bookings/fare-lock', methods=['POST'])
def lock_fare():
    data = request.json or {}
    flight_number = data.get('flight_number')
    passenger_name = data.get('passenger_name')
    
    success, message = flights.api_lock_fare(flight_number, passenger_name)
    return jsonify({
        "success": success,
        "message": message
    }), 200 if success else 400

if __name__ == '__main__':
    # Start the server on localhost:5000
    print("Starting Airline Reservation API Server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
