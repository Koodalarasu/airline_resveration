from database import get_connection

def add_flight(flight):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO flights VALUES (?, ?, ?, ?, ?)", 
        (flight.flight_number, flight.origin, flight.destination, flight.departure_time, flight.seats_available))
    conn.commit()
    conn.close()
    print("Flight added.")

def view_all_flights():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM flights")
    flights = cursor.fetchall()
    if flights:
        print("Flight Number\tOrigin\tDestination\tDeparture\tSeats")
        for f in flights:
            print(f"{f[0]}\t{f[1]}\t{f[2]}\t{f[3]}\t{f[4]}")
    else:
        print("No flights found.")
    conn.close()

def search_flight(flight_number=None, origin=None, destination=None):
    conn = get_connection()
    cursor = conn.cursor()
    query = "SELECT * FROM flights WHERE 1=1"
    params = []

    if flight_number:
        query += " AND flight_number = ?"
        params.append(flight_number)
    if origin:
        query += " AND origin = ?"
        params.append(origin)
    if destination:
        query += " AND destination = ?"
        params.append(destination)

    cursor.execute(query, params)
    results = cursor.fetchall()

    if results:
        print("Flight Number\tOrigin\tDestination\tDeparture\tSeats")
        for f in results:
            print(f"{f[0]}\t{f[1]}\t{f[2]}\t{f[3]}\t{f[4]}")
    else:
        print("No matching flights.")
    conn.close()

def book_ticket(flight_number, passenger_name):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT seats_available FROM flights WHERE flight_number = ?", (flight_number,))
    row = cursor.fetchone()
    if not row:
        print("Flight not found.")
    elif row[0] <= 0:
        print("No seats available.")
    else:
        cursor.execute("INSERT INTO passengers (flight_number, passenger_name) VALUES (?, ?)", (flight_number, passenger_name))
        cursor.execute("UPDATE flights SET seats_available = seats_available - 1 WHERE flight_number = ?", (flight_number,))
        conn.commit()
        print("Ticket booked.")
    conn.close()

def cancel_ticket(flight_number, passenger_name):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM passengers WHERE flight_number = ? AND passenger_name = ?", (flight_number, passenger_name))
    passenger = cursor.fetchone()
    if not passenger:
        print("Passenger not found.")
    else:
        cursor.execute("DELETE FROM passengers WHERE id = ?", (passenger[0],))
        cursor.execute("UPDATE flights SET seats_available = seats_available + 1 WHERE flight_number = ?", (flight_number,))
        conn.commit()
        print("Ticket canceled.")
    conn.close()

def view_bookings(flight_number):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT passenger_name FROM passengers WHERE flight_number = ?", (flight_number,))
    passengers = cursor.fetchall()
    if passengers:
        print(f"Passengers on flight {flight_number}:")
        for p in passengers:
            print(p[0])
    else:
        print("No bookings.")
    conn.close()

def check_availability(flight_number):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT seats_available FROM flights WHERE flight_number = ?", (flight_number,))
    row = cursor.fetchone()
    if row:
        print(f"Seats available: {row[0]}")
    else:
        print("Flight not found.")
    conn.close()

def api_add_flight(flight_number, origin, destination, departure_time, seats_available, price=350, status="On Time"):
    if not flight_number or not origin or not destination or not departure_time:
        return False, "All fields are required."
    
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT flight_number FROM flights WHERE flight_number = ?", (flight_number,))
        if cursor.fetchone():
            return False, f"Flight {flight_number} already exists."
        
        cursor.execute("""
            INSERT INTO flights (flight_number, origin, destination, departure_time, seats_available, status, price) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (flight_number, origin, destination, departure_time, seats_available, status, price))
        conn.commit()
        return True, "Flight added successfully."
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_get_all_flights():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT flight_number, origin, destination, departure_time, seats_available, status, price FROM flights")
    rows = cursor.fetchall()
    conn.close()
    
    flights_list = []
    for r in rows:
        flights_list.append({
            "flight_number": r[0],
            "origin": r[1],
            "destination": r[2],
            "departure_time": r[3],
            "seats_available": r[4],
            "status": r[5] if r[5] else "On Time",
            "price": r[6] if r[6] else 350
        })
    return flights_list

def api_search_flights(flight_number=None, origin=None, destination=None):
    conn = get_connection()
    cursor = conn.cursor()
    query = "SELECT flight_number, origin, destination, departure_time, seats_available, status, price FROM flights WHERE 1=1"
    params = []

    if flight_number:
        query += " AND flight_number LIKE ?"
        params.append(f"%{flight_number}%")
    if origin:
        query += " AND origin LIKE ?"
        params.append(f"%{origin}%")
    if destination:
        query += " AND destination LIKE ?"
        params.append(f"%{destination}%")

    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()

    flights_list = []
    for r in rows:
        flights_list.append({
            "flight_number": r[0],
            "origin": r[1],
            "destination": r[2],
            "departure_time": r[3],
            "seats_available": r[4],
            "status": r[5] if r[5] else "On Time",
            "price": r[6] if r[6] else 350
        })
    return flights_list

def api_get_booked_seats(flight_number):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT seat_number FROM passengers WHERE flight_number = ? AND seat_number IS NOT NULL", (flight_number,))
    rows = cursor.fetchall()
    conn.close()
    return [r[0] for r in rows]

def add_notification(username, message, cursor=None):
    import datetime
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    if cursor:
        cursor.execute("INSERT INTO notifications (username, message, timestamp, read) VALUES (?, ?, ?, 0)", (username, message, now_str))
    else:
        conn = get_connection()
        c = conn.cursor()
        c.execute("INSERT INTO notifications (username, message, timestamp, read) VALUES (?, ?, ?, 0)", (username, message, now_str))
        conn.commit()
        conn.close()

def api_book_ticket(flight_number, passenger_name, seat_number, cabin_class, meal_preference='Standard', baggage_allowance='15kg Cabin', lounge_access=0, priority_boarding=0, promo_code=None, carbon_offset=0, fare_locked=0, fare_lock_expiry=None):
    import random
    import string
    
    if not flight_number or not passenger_name or not seat_number or not cabin_class:
        return False, "Flight, passenger, seat, and cabin class are all required."

    conn = get_connection()
    cursor = conn.cursor()
    try:
        # Check flight exists and has seats
        cursor.execute("SELECT seats_available, price FROM flights WHERE flight_number = ?", (flight_number,))
        flight_row = cursor.fetchone()
        if not flight_row:
            return False, "Flight not found."
            
        seats_available, price = flight_row
        if seats_available <= 0:
            return False, "No seats available on this flight."
            
        # Verify seat is not already occupied
        cursor.execute("SELECT id FROM passengers WHERE flight_number = ? AND seat_number = ?", (flight_number, seat_number))
        if cursor.fetchone():
            return False, f"Seat {seat_number} is already occupied on this flight."
            
        # Generate unique PNR
        pnr = None
        while True:
            candidate = "AE-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=4))
            cursor.execute("SELECT id FROM passengers WHERE pnr = ?", (candidate,))
            if not cursor.fetchone():
                pnr = candidate
                break
                
        # Write booking
        cursor.execute("""
            INSERT INTO passengers (flight_number, passenger_name, pnr, seat_number, cabin_class, meal_preference, baggage_allowance, lounge_access, priority_boarding, promo_code, carbon_offset, bid_amount, bid_status, fare_locked, fare_lock_expiry) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'None', 0, NULL)
        """, (flight_number, passenger_name, pnr, seat_number, cabin_class, meal_preference, baggage_allowance, lounge_access, priority_boarding, promo_code, carbon_offset))
        
        # Decrement seat count
        cursor.execute("UPDATE flights SET seats_available = seats_available - 1 WHERE flight_number = ?", (flight_number,))
        
        # Credit 1,000 points to user
        cursor.execute("UPDATE users SET miles_balance = miles_balance + 1000 WHERE username = ?", (passenger_name,))
        
        # If carbon offset is enabled, deduct 200 miles as points payment (optional offsets reward)
        if int(carbon_offset) == 1:
            cursor.execute("UPDATE users SET miles_balance = CASE WHEN miles_balance >= 200 THEN miles_balance - 200 ELSE 0 END WHERE username = ?", (passenger_name,))
            add_notification(passenger_name, f"Thank you for offsetting your carbon footprint! 200 points redeemed. (PNR: {pnr})", cursor)
            
        # Add normal booking alert
        add_notification(passenger_name, f"Booking confirmed for flight {flight_number}! assigned seat {seat_number}. PNR: {pnr}", cursor)
        
        conn.commit()
        return True, f"Ticket booked successfully! PNR: {pnr}"
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_cancel_ticket(pnr):
    if not pnr:
        return False, "PNR is required for ticket cancellation."

    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT flight_number, passenger_name FROM passengers WHERE pnr = ?", (pnr,))
        row = cursor.fetchone()
        if not row:
            return False, f"No booking found with PNR '{pnr}'."
        
        flight_number, passenger_name = row
        
        # Delete booking
        cursor.execute("DELETE FROM passengers WHERE pnr = ?", (pnr,))
        
        # Free up seat
        cursor.execute("UPDATE flights SET seats_available = seats_available + 1 WHERE flight_number = ?", (flight_number,))
        
        # Deduct miles
        cursor.execute("UPDATE users SET miles_balance = CASE WHEN miles_balance >= 1000 THEN miles_balance - 1000 ELSE 0 END WHERE username = ?", (passenger_name,))
        
        # Notify
        add_notification(passenger_name, f"Ticket PNR: {pnr} has been cancelled successfully. 1,000 miles adjusted.", cursor)
        
        conn.commit()
        return True, "Ticket canceled successfully."
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_get_bookings(flight_number):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT passenger_name, pnr, seat_number, cabin_class, meal_preference, baggage_allowance, lounge_access, priority_boarding 
        FROM passengers 
        WHERE flight_number = ?
    """, (flight_number,))
    rows = cursor.fetchall()
    conn.close()
    
    bookings = []
    for r in rows:
        bookings.append({
            "passenger_name": r[0],
            "pnr": r[1],
            "seat_number": r[2],
            "cabin_class": r[3] if r[3] else "Economy",
            "meal_preference": r[4] if r[4] else "Standard",
            "baggage_allowance": r[5] if r[5] else "15kg Cabin",
            "lounge_access": r[6] if r[6] else 0,
            "priority_boarding": r[7] if r[7] else 0
        })
    return bookings

def api_get_passenger_bookings(passenger_name):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT p.flight_number, f.origin, f.destination, f.departure_time, p.pnr, p.seat_number, p.cabin_class, f.status, f.price,
               p.meal_preference, p.baggage_allowance, p.lounge_access, p.priority_boarding, p.carbon_offset, p.bid_amount, p.bid_status, p.fare_locked, p.fare_lock_expiry, p.review_rating
        FROM passengers p 
        JOIN flights f ON p.flight_number = f.flight_number 
        WHERE p.passenger_name = ?
    """, (passenger_name,))
    rows = cursor.fetchall()
    conn.close()
    
    bookings = []
    for r in rows:
        bookings.append({
            "flight_number": r[0],
            "origin": r[1],
            "destination": r[2],
            "departure_time": r[3],
            "pnr": r[4],
            "seat_number": r[5],
            "cabin_class": r[6] if r[6] else "Economy",
            "status": r[7] if r[7] else "On Time",
            "price": r[8] if r[8] else 350,
            "meal_preference": r[9] if r[9] else "Standard",
            "baggage_allowance": r[10] if r[10] else "15kg Cabin",
            "lounge_access": r[11] if r[11] else 0,
            "priority_boarding": r[12] if r[12] else 0,
            "carbon_offset": r[13] if r[13] else 0,
            "bid_amount": r[14] if r[14] else 0,
            "bid_status": r[15] if r[15] else "None",
            "fare_locked": r[16] if r[16] else 0,
            "fare_lock_expiry": r[17] if r[17] else "",
            "review_rating": r[18] if r[18] else 0
        })
    return bookings

def api_update_flight_status(flight_number, status):
    if not flight_number or not status:
        return False, "Flight number and status are required."
        
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT flight_number FROM flights WHERE flight_number = ?", (flight_number,))
        if not cursor.fetchone():
            return False, "Flight not found."
            
        cursor.execute("UPDATE flights SET status = ? WHERE flight_number = ?", (status, flight_number))
        
        # Notify passengers
        cursor.execute("SELECT passenger_name FROM passengers WHERE flight_number = ?", (flight_number,))
        passengers = cursor.fetchall()
        for p in passengers:
            add_notification(p[0], f"Flight alert! {flight_number} status updated to: {status}.", cursor)
            
        conn.commit()
        return True, f"Flight {flight_number} status updated to {status}."
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_upgrade_booking(pnr, upgrade_type, username):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        # Fetch current points
        cursor.execute("SELECT miles_balance FROM users WHERE username = ?", (username,))
        user_row = cursor.fetchone()
        if not user_row:
            return False, "User not found."
        
        current_miles = user_row[0]
        
        # Fetch booking details
        cursor.execute("SELECT flight_number, cabin_class, seat_number FROM passengers WHERE pnr = ?", (pnr,))
        booking_row = cursor.fetchone()
        if not booking_row:
            return False, "Booking not found."
            
        flight_number, cabin_class, seat_number = booking_row
        
        if upgrade_type == 'cabin':
            if cabin_class == 'First Class':
                return False, "Ticket is already First Class."
            if current_miles < 2000:
                return False, f"Insufficient miles. Cabin upgrade costs 2,000 pts (You have {current_miles})."
                
            # Assign first class seat (rows 1-2)
            cursor.execute("SELECT seat_number FROM passengers WHERE flight_number = ? AND seat_number IS NOT NULL", (flight_number,))
            taken_seats = [r[0] for r in cursor.fetchall()]
            
            new_seat = None
            for row in [1, 2]:
                for col in ['A', 'B', 'C', 'D', 'E', 'F']:
                    candidate = f"{row}{col}"
                    if candidate not in taken_seats:
                        new_seat = candidate
                        break
                if new_seat:
                    break
                    
            if not new_seat:
                return False, "No seats available in First Class cabin."
                
            cursor.execute("""
                UPDATE passengers 
                SET cabin_class = 'First Class', seat_number = ? 
                WHERE pnr = ?
            """, (new_seat, pnr))
            cursor.execute("UPDATE users SET miles_balance = miles_balance - 2000 WHERE username = ?", (username,))
            
            add_notification(username, f"SyncMiles: Upgraded PNR {pnr} to First Class! Assigned seat {new_seat}.", cursor)
            
            conn.commit()
            return True, f"Upgraded to First Class! Assigned seat {new_seat}."
            
        elif upgrade_type == 'lounge':
            cursor.execute("SELECT lounge_access FROM passengers WHERE pnr = ?", (pnr,))
            if cursor.fetchone()[0] == 1:
                return False, "Lounge access is already active on this booking."
            if current_miles < 1200:
                return False, f"Insufficient miles. Lounge access costs 1,200 pts (You have {current_miles})."
                
            cursor.execute("UPDATE passengers SET lounge_access = 1 WHERE pnr = ?", (pnr,))
            cursor.execute("UPDATE users SET miles_balance = miles_balance - 1200 WHERE username = ?", (username,))
            
            add_notification(username, f"SyncMiles: Lounge Access added successfully to booking reference {pnr}.", cursor)
            
            conn.commit()
            return True, "Airport Lounge Access added to booking."
            
        elif upgrade_type == 'baggage':
            cursor.execute("SELECT baggage_allowance FROM passengers WHERE pnr = ?", (pnr,))
            if cursor.fetchone()[0] == '40kg Heavy Checked':
                return False, "Baggage is already upgraded to maximum heavy checked limit."
            if current_miles < 800:
                return False, f"Insufficient miles. Heavy baggage upgrade costs 800 pts (You have {current_miles})."
                
            cursor.execute("UPDATE passengers SET baggage_allowance = '40kg Heavy Checked' WHERE pnr = ?", (pnr,))
            cursor.execute("UPDATE users SET miles_balance = miles_balance - 800 WHERE username = ?", (username,))
            
            add_notification(username, f"SyncMiles: Baggage upgraded to 40kg Heavy Checked for booking {pnr}.", cursor)
            
            conn.commit()
            return True, "Baggage allowance upgraded to 40kg Heavy Checked."
            
        else:
            return False, "Invalid upgrade option."
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_change_seat(pnr, new_seat_number):
    if not pnr or not new_seat_number:
        return False, "PNR and new seat number are required."
        
    conn = get_connection()
    cursor = conn.cursor()
    try:
        # Get booking details
        cursor.execute("SELECT flight_number, cabin_class, passenger_name FROM passengers WHERE pnr = ?", (pnr,))
        row = cursor.fetchone()
        if not row:
            return False, "Booking not found."
            
        flight_number, cabin_class, passenger_name = row
        
        # Verify seat row match class
        try:
            row_num = int(new_seat_number[:-1])
        except ValueError:
            return False, "Invalid seat format."
            
        is_first_class_seat = row_num <= 2
        if cabin_class == 'First Class' and not is_first_class_seat:
            return False, "First Class ticket holders must choose a seat in rows 1-2."
        elif cabin_class == 'Economy' and is_first_class_seat:
            return False, "Economy Class ticket holders must choose a seat in rows 3-8."
            
        # Verify seat is not already occupied
        cursor.execute("SELECT id FROM passengers WHERE flight_number = ? AND seat_number = ?", (flight_number, new_seat_number))
        if cursor.fetchone():
            return False, f"Seat {new_seat_number} is already occupied on this flight."
            
        # Update seat
        cursor.execute("UPDATE passengers SET seat_number = ? WHERE pnr = ?", (new_seat_number, pnr))
        
        # Notify
        add_notification(passenger_name, f"Seating change: PNR {pnr} seat changed to {new_seat_number}.", cursor)
        
        conn.commit()
        return True, f"Seat successfully changed to {new_seat_number}."
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_get_analytics():
    conn = get_connection()
    cursor = conn.cursor()
    try:
        # Total Bookings
        cursor.execute("SELECT COUNT(*) FROM passengers")
        total_bookings = cursor.fetchone()[0]
        
        # Active Routes
        cursor.execute("SELECT COUNT(*) FROM flights WHERE status != 'Cancelled'")
        active_routes = cursor.fetchone()[0]
        
        # Flights occupancy and details
        cursor.execute("SELECT flight_number, seats_available, price FROM flights")
        flights_rows = cursor.fetchall()
        
        occupancy_chart = []
        total_capacity = 0
        booked_total = 0
        total_revenue = 0
        rev_first = 0
        rev_economy = 0
        
        for f_num, s_avail, base_price in flights_rows:
            cursor.execute("SELECT cabin_class FROM passengers WHERE flight_number = ?", (f_num,))
            bookings = cursor.fetchall()
            b_count = len(bookings)
            
            capacity = b_count + s_avail
            total_capacity += capacity
            booked_total += b_count
            
            for b in bookings:
                c_class = b[0]
                mult = 2.5 if c_class == 'First Class' else 1.0
                price_paid = round(base_price * mult)
                total_revenue += price_paid
                if c_class == 'First Class':
                    rev_first += price_paid
                else:
                    rev_economy += price_paid
            
            pct = round((b_count / capacity * 100)) if capacity > 0 else 0
            occupancy_chart.append({
                "flight_number": f_num,
                "occupancy": pct
            })
            
        avg_occupancy = round((booked_total / total_capacity * 100)) if total_capacity > 0 else 0
        
        revenue_by_class = [
            {"name": "First Class", "value": rev_first},
            {"name": "Economy Class", "value": rev_economy}
        ]
        
        return {
            "total_bookings": total_bookings,
            "active_routes": active_routes,
            "average_occupancy": f"{avg_occupancy}%",
            "total_revenue": f"${total_revenue:,}",
            "occupancy_chart": occupancy_chart,
            "revenue_by_class": revenue_by_class
        }
    except Exception as e:
        print("Analytics error:", e)
        return {
            "total_bookings": 0,
            "active_routes": 0,
            "average_occupancy": "0%",
            "total_revenue": "$0",
            "occupancy_chart": [],
            "revenue_by_class": []
        }
    finally:
        conn.close()

def api_delete_flight(flight_number):
    if not flight_number:
        return False, "Flight number is required."
        
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT flight_number FROM flights WHERE flight_number = ?", (flight_number,))
        if not cursor.fetchone():
            return False, "Flight not found."
            
        cursor.execute("SELECT passenger_name FROM passengers WHERE flight_number = ?", (flight_number,))
        passengers = cursor.fetchall()
        for p in passengers:
            cursor.execute("UPDATE users SET miles_balance = CASE WHEN miles_balance >= 1000 THEN miles_balance - 1000 ELSE 0 END WHERE username = ?", (p[0],))
            add_notification(p[0], f"Important Flight Cancellation: flight route {flight_number} has been deleted. Bookings cancelled.", cursor)
            
        cursor.execute("DELETE FROM passengers WHERE flight_number = ?", (flight_number,))
        cursor.execute("DELETE FROM flights WHERE flight_number = ?", (flight_number,))
        
        conn.commit()
        return True, f"Flight route {flight_number} and all its bookings successfully deleted."
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

# ================= NEW AEROSYNC ELITE FEATURES =================

def api_update_profile(username, email, phone, passport, nationality, default_meal, default_seat_pref):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            UPDATE users 
            SET email = ?, phone = ?, passport = ?, nationality = ?, default_meal = ?, default_seat_pref = ? 
            WHERE username = ?
        """, (email, phone, passport, nationality, default_meal, default_seat_pref, username))
        conn.commit()
        add_notification(username, "Preferences Alert: Travel profile preferences saved successfully.", cursor)
        return True, "Profile preferences updated successfully."
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_place_upgrade_bid(pnr, bid_amount, username):
    try:
        bid_amount = int(bid_amount)
    except ValueError:
        return False, "Bid amount must be a number."
        
    if bid_amount <= 0:
        return False, "Bid amount must be greater than zero."

    conn = get_connection()
    cursor = conn.cursor()
    try:
        # Check current points
        cursor.execute("SELECT miles_balance FROM users WHERE username = ?", (username,))
        user_row = cursor.fetchone()
        if not user_row or user_row[0] < bid_amount:
            return False, f"Insufficient SyncMiles. Bidding requires {bid_amount} points."
            
        # Check booking details
        cursor.execute("SELECT cabin_class, bid_amount, bid_status FROM passengers WHERE pnr = ? AND passenger_name = ?", (pnr, username))
        booking = cursor.fetchone()
        if not booking:
            return False, "Booking reference not found."
            
        cabin, current_bid, status = booking
        if cabin == 'First Class' or status == 'Approved':
            return False, "Booking is already First Class."
            
        # Refund current bid if any
        if status == 'Pending' and current_bid > 0:
            cursor.execute("UPDATE users SET miles_balance = miles_balance + ? WHERE username = ?", (current_bid, username))
            
        # Lock points for new bid
        cursor.execute("UPDATE users SET miles_balance = miles_balance - ? WHERE username = ?", (bid_amount, username))
        
        # Save bid
        cursor.execute("UPDATE passengers SET bid_amount = ?, bid_status = 'Pending' WHERE pnr = ?", (bid_amount, pnr))
        conn.commit()
        
        add_notification(username, f"Upgrade Bid: Placed bid of {bid_amount} points on PNR {pnr} to upgrade to First Class.", cursor)
        return True, f"Bid of {bid_amount} points successfully submitted!"
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_get_active_bids():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT p.pnr, p.passenger_name, p.flight_number, p.bid_amount, p.cabin_class, f.origin, f.destination
        FROM passengers p
        JOIN flights f ON p.flight_number = f.flight_number
        WHERE p.bid_status = 'Pending' AND p.bid_amount > 0
    """)
    rows = cursor.fetchall()
    conn.close()
    
    bids = []
    for r in rows:
        bids.append({
            "pnr": r[0],
            "passenger_name": r[1],
            "flight_number": r[2],
            "bid_amount": r[3],
            "cabin_class": r[4],
            "origin": r[5],
            "destination": r[6]
        })
    return bids

def api_process_bid(pnr, action):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT passenger_name, flight_number, bid_amount FROM passengers WHERE pnr = ?", (pnr,))
        row = cursor.fetchone()
        if not row:
            return False, "Booking reference not found."
            
        username, flight_number, bid_amount = row
        
        if action == 'approve':
            # Assign first class seat (rows 1-2)
            cursor.execute("SELECT seat_number FROM passengers WHERE flight_number = ? AND seat_number IS NOT NULL", (flight_number,))
            taken_seats = [r[0] for r in cursor.fetchall()]
            
            new_seat = None
            for row in [1, 2]:
                for col in ['A', 'B', 'C', 'D', 'E', 'F']:
                    candidate = f"{row}{col}"
                    if candidate not in taken_seats:
                        new_seat = candidate
                        break
                if new_seat:
                    break
                    
            if not new_seat:
                # Refund points immediately since we can't seat them
                cursor.execute("UPDATE users SET miles_balance = miles_balance + ? WHERE username = ?", (bid_amount, username))
                cursor.execute("UPDATE passengers SET bid_status = 'Rejected', bid_amount = 0 WHERE pnr = ?", (pnr,))
                add_notification(username, f"Upgrade bid PNR {pnr} auto-declined: No First Class seats open. Miles refunded.", cursor)
                conn.commit()
                return False, "Approval failed: First Class cabin has no open seats. Bid rejected and refunded."
                
            # Approve bid & seat
            cursor.execute("""
                UPDATE passengers 
                SET cabin_class = 'First Class', seat_number = ?, bid_status = 'Approved' 
                WHERE pnr = ?
            """, (new_seat, pnr))
            
            add_notification(username, f"Bid Approved! PNR {pnr} upgraded to First Class. Seat assigned: {new_seat}.", cursor)
            conn.commit()
            return True, f"Bid approved! Assigned seat {new_seat}."
            
        elif action == 'reject':
            cursor.execute("UPDATE passengers SET bid_status = 'Rejected' WHERE pnr = ?", (pnr,))
            cursor.execute("UPDATE users SET miles_balance = miles_balance + ? WHERE username = ?", (bid_amount, username))
            
            add_notification(username, f"Bid Declined: Your upgrade offer for PNR {pnr} was declined. {bid_amount} points refunded.", cursor)
            conn.commit()
            return True, "Bid rejected and points refunded."
            
        else:
            return False, "Invalid action."
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_submit_review(pnr, rating, comment):
    try:
        rating = int(rating)
    except ValueError:
        return False, "Rating must be an integer (1-5)."

    if rating < 1 or rating > 5:
        return False, "Rating must be between 1 and 5."

    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT passenger_name, flight_number FROM passengers WHERE pnr = ?", (pnr,))
        row = cursor.fetchone()
        if not row:
            return False, "Booking not found."
            
        username, flight_number = row
        cursor.execute("UPDATE passengers SET review_rating = ?, review_comment = ? WHERE pnr = ?", (rating, comment, pnr))
        conn.commit()
        
        add_notification(username, f"Thank you! Feedback received for flight {flight_number} (PNR: {pnr}).", cursor)
        return True, "Flight review submitted successfully. Thank you!"
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()

def api_get_flight_reviews(flight_number):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT passenger_name, review_rating, review_comment 
        FROM passengers 
        WHERE flight_number = ? AND review_rating > 0
    """, (flight_number,))
    rows = cursor.fetchall()
    conn.close()
    
    reviews = []
    for r in rows:
        reviews.append({
            "passenger_name": r[0],
            "rating": r[1],
            "comment": r[2]
        })
    return reviews

def api_get_notifications(username):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, message, timestamp, read FROM notifications WHERE username = ? ORDER BY id DESC", (username,))
    rows = cursor.fetchall()
    conn.close()
    
    notifs = []
    for r in rows:
        notifs.append({
            "id": r[0],
            "message": r[1],
            "timestamp": r[2],
            "read": r[3]
        })
    return notifs

def api_mark_notifications_read(username):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE notifications SET read = 1 WHERE username = ?", (username,))
        conn.commit()
        return True, "Notifications marked read."
    except Exception as e:
        return False, str(e)
    finally:
        conn.close()

def api_lock_fare(flight_number, passenger_name):
    import random
    import string
    import datetime
    
    conn = get_connection()
    cursor = conn.cursor()
    try:
        # Check current points
        cursor.execute("SELECT miles_balance FROM users WHERE username = ?", (passenger_name,))
        user_row = cursor.fetchone()
        if not user_row or user_row[0] < 150:
            return False, "Insufficient points to lock fare. (Costs 150 pts)"
            
        # Check flight exists and has seats
        cursor.execute("SELECT seats_available FROM flights WHERE flight_number = ?", (flight_number,))
        flight_row = cursor.fetchone()
        if not flight_row:
            return False, "Flight route not found."
            
        seats_available = flight_row[0]
        if seats_available <= 0:
            return False, "No seats available to lock on this flight."
            
        # Generate PNR
        pnr = None
        while True:
            candidate = "FL-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=4))
            cursor.execute("SELECT id FROM passengers WHERE pnr = ?", (candidate,))
            if not cursor.fetchone():
                pnr = candidate
                break
                
        # Deduct 150 points holding fee
        cursor.execute("UPDATE users SET miles_balance = miles_balance - 150 WHERE username = ?", (passenger_name,))
        
        # Calculate expiry: 48 hours from now
        expiry_str = (datetime.datetime.now() + datetime.timedelta(hours=48)).strftime("%Y-%m-%d %H:%M")
        
        # Insert lock ticket
        cursor.execute("""
            INSERT INTO passengers (flight_number, passenger_name, pnr, seat_number, cabin_class, fare_locked, fare_lock_expiry) 
            VALUES (?, ?, ?, 'Locked', 'Economy', 1, ?)
        """, (flight_number, passenger_name, pnr, expiry_str))
        
        # Decrement seat count
        cursor.execute("UPDATE flights SET seats_available = seats_available - 1 WHERE flight_number = ?", (flight_number,))
        
        # Add alert
        add_notification(passenger_name, f"Fare Lock: Price locked for flight {flight_number}. PNR: {pnr}. Expires on: {expiry_str}.", cursor)
        
        conn.commit()
        return True, f"Fare locked successfully! PNR: {pnr}"
    except Exception as e:
        return False, f"Database error: {str(e)}"
    finally:
        conn.close()



