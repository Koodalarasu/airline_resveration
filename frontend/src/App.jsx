import React, { useState, useEffect } from 'react';

export default function App() {
  // App States
  const [currentUser, setCurrentUser] = useState(localStorage.getItem('aerosync_username') || null);
  const [milesBalance, setMilesBalance] = useState(parseInt(localStorage.getItem('aerosync_miles')) || 0);
  const [currentTab, setCurrentTab] = useState('flights-tab');
  const [isLoginView, setIsLoginView] = useState(true);
  
  // Auth Form Inputs
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  
  // Passenger Travel Profile Preferences
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profilePassport, setProfilePassport] = useState('');
  const [profileNationality, setProfileNationality] = useState('');
  const [profileDefaultMeal, setProfileDefaultMeal] = useState('Standard');
  const [profileDefaultSeatPref, setProfileDefaultSeatPref] = useState('Window');

  // Search & Filter Inputs
  const [searchOrigin, setSearchOrigin] = useState('');
  const [searchDestination, setSearchDestination] = useState('');
  const [searchFlightNo, setSearchFlightNo] = useState('');
  const [searchPriceLimit, setSearchPriceLimit] = useState(1200);
  const [searchSort, setSearchSort] = useState('price-asc');
  
  // Flights & Bookings Data
  const [flights, setFlights] = useState([]);
  const [userBookings, setUserBookings] = useState([]);
  const [flightsCountText, setFlightsCountText] = useState('0 found');
  const [loadingFlights, setLoadingFlights] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  
  // Loyalty User Stats & badges
  const [loyaltyStats, setLoyaltyStats] = useState({ count: 0, points: 0, tier: 'Bronze', progress: 0, desc: '' });
  const [hasGreenBadge, setHasGreenBadge] = useState(false);

  // Notifications Bell
  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  // Flight Tracker states
  const [trackerFlightNo, setTrackerFlightNo] = useState('');
  const [trackerFlightData, setTrackerFlightData] = useState(null);
  const [trackerSearched, setTrackerSearched] = useState(false);

  // Booking Customization Modal States
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [cabinClass, setCabinClass] = useState('Economy');
  const [passengerName, setPassengerName] = useState('');
  const [mealPreference, setMealPreference] = useState('Standard');
  const [baggageAllowance, setBaggageAllowance] = useState('15kg Cabin');
  const [loungeAccess, setLoungeAccess] = useState(false);
  const [priorityBoarding, setPriorityBoarding] = useState(false);
  const [checkoutPromoCode, setCheckoutPromoCode] = useState('');
  const [promoDiscountPercentage, setPromoDiscountPercentage] = useState(0);
  const [promoDiscountFlat, setPromoDiscountFlat] = useState(0);
  const [promoAppliedCode, setPromoAppliedCode] = useState('');
  const [carbonOffsetSelected, setCarbonOffsetSelected] = useState(false);
  
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showAllergenPopup, setShowAllergenPopup] = useState(false);

  // Seat Change Modal States
  const [showSeatChangeModal, setShowSeatChangeModal] = useState(false);
  const [seatChangeBooking, setSeatChangeBooking] = useState(null);
  const [changeSelectedSeat, setChangeSelectedSeat] = useState(null);
  const [changeOccupiedSeats, setChangeOccupiedSeats] = useState([]);

  // Bidding states
  const [bidUpgradePnr, setBidUpgradePnr] = useState('');
  const [bidPointsValue, setBidPointsValue] = useState(500);

  // Loyalty store upgrade states
  const [upgradeCabinBookingPnr, setUpgradeCabinBookingPnr] = useState('');
  const [upgradeLoungeBookingPnr, setUpgradeLoungeBookingPnr] = useState('');
  const [upgradeBaggageBookingPnr, setUpgradeBaggageBookingPnr] = useState('');

  // Review Feedback states
  const [reviewBookingPnr, setReviewBookingPnr] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Luggage tag states
  const [showBaggageScalePnr, setShowBaggageScalePnr] = useState('');
  const [suitcaseWeight, setSuitcaseWeight] = useState(18);
  const [suitcaseWidth, setSuitcaseWidth] = useState(45);
  const [suitcaseHeight, setSuitcaseHeight] = useState(65);
  const [generatedTagBarcode, setGeneratedTagBarcode] = useState(null);

  // Admin Cockpit states
  const [adminFlights, setAdminFlights] = useState([]);
  const [adminStats, setAdminStats] = useState({ bookings: 0, flights: 0, occupancy: '0%', revenue: '$0' });
  const [occupancyChartData, setOccupancyChartData] = useState([]);
  const [revenueByClass, setRevenueByClass] = useState([]);
  const [manifestFlightNo, setManifestFlightNo] = useState('');
  const [manifestPassengers, setManifestPassengers] = useState([]);
  const [loadingManifest, setLoadingManifest] = useState(false);
  
  // Admin Cockpit Bids & Reviews
  const [adminActiveBids, setAdminActiveBids] = useState([]);
  const [manifestReviews, setManifestReviews] = useState([]);
  const [reviewsAnalyticsFlightNo, setReviewsAnalyticsFlightNo] = useState('');

  // Admin Status & Delete Manager States
  const [statusFlightNo, setStatusFlightNo] = useState('');
  const [statusValue, setStatusValue] = useState('On Time');
  
  // Admin Create Flight Form States
  const [addFlightNo, setAddFlightNo] = useState('');
  const [addSeats, setAddSeats] = useState('');
  const [addPrice, setAddPrice] = useState('');
  const [addStatus, setAddStatus] = useState('On Time');
  const [addOrigin, setAddOrigin] = useState('');
  const [addDest, setAddDest] = useState('');
  const [addTime, setAddTime] = useState('');

  // Toast Alerts State
  const [toasts, setToasts] = useState([]);

  // Toast Trigger Helper
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3800);
  };

  // Helper: Fetch Loyalty Miles and Preferences from API
  const fetchMilesAndProfile = async (username) => {
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(username)}/miles`);
      const data = await res.json();
      if (data.miles_balance !== undefined) {
        setMilesBalance(data.miles_balance);
        localStorage.setItem('aerosync_miles', data.miles_balance);
        
        // Auto fill profile preferences
        setProfileEmail(data.email || '');
        setProfilePhone(data.phone || '');
        setProfilePassport(data.passport || '');
        setProfileNationality(data.nationality || '');
        setProfileDefaultMeal(data.default_meal || 'Standard');
        setProfileDefaultSeatPref(data.default_seat_pref || 'Window');
      }
    } catch (err) {
      console.error('Error fetching miles:', err);
    }
  };

  // Fetch bell notifications
  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/notifications?username=${encodeURIComponent(currentUser)}`);
      const data = await res.json();
      setNotifications(data);
      const unread = data.filter(n => !n.read).length;
      setUnreadNotifCount(unread);
    } catch (err) {
      console.error(err);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      const res = await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: currentUser })
      });
      const data = await res.json();
      if (data.success) {
        fetchNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Load appropriate data when Tab changes or Login state changes
  useEffect(() => {
    if (currentUser) {
      fetchMilesAndProfile(currentUser);
      updateUserStats();
      fetchNotifications();
      if (currentTab === 'flights-tab') {
        fetchFlights();
      } else if (currentTab === 'bookings-tab') {
        fetchBookings();
      } else if (currentTab === 'admin-tab') {
        setupAdminTab();
      }
    } else {
      setCurrentTab('flights-tab');
    }
  }, [currentUser, currentTab]);

  // Auth Operations
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!usernameInput || !passwordInput) return;

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameInput.trim(), password: passwordInput.trim() })
      });
      const data = await res.json();
      
      if (data.success) {
        setCurrentUser(data.username);
        localStorage.setItem('aerosync_username', data.username);
        
        if (data.user_info) {
          setMilesBalance(data.user_info.miles_balance);
          localStorage.setItem('aerosync_miles', data.user_info.miles_balance);
          setProfileEmail(data.user_info.email || '');
          setProfilePhone(data.user_info.phone || '');
          setProfilePassport(data.user_info.passport || '');
          setProfileNationality(data.user_info.nationality || '');
          setProfileDefaultMeal(data.user_info.default_meal || 'Standard');
          setProfileDefaultSeatPref(data.user_info.default_seat_pref || 'Window');
        }
        
        showToast(`Successfully logged in as ${data.username}!`);
        
        // Reset inputs
        setUsernameInput('');
        setPasswordInput('');
        
        // Role redirect
        if (data.username.toLowerCase() === 'admin') {
          setCurrentTab('admin-tab');
        } else {
          setCurrentTab('flights-tab');
        }
      } else {
        showToast(data.message || 'Login failed.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Connection failed. Server might be offline.', 'error');
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!usernameInput || !passwordInput) return;

    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameInput.trim(), password: passwordInput.trim() })
      });
      const data = await res.json();
      
      if (data.success) {
        showToast('Registration successful! Please log in.', 'success');
        setIsLoginView(true);
      } else {
        showToast(data.message || 'Registration failed.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Connection failed. Server might be offline.', 'error');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setMilesBalance(0);
    setNotifications([]);
    setUnreadNotifCount(0);
    setHasGreenBadge(false);
    localStorage.removeItem('aerosync_username');
    localStorage.removeItem('aerosync_miles');
    showToast('Logged out successfully.');
  };

  // Get user loyalty stats and Green badges
  const updateUserStats = async () => {
    try {
      const res = await fetch(`/api/bookings/passenger/${encodeURIComponent(currentUser)}`);
      const data = await res.json();
      const count = data.length;
      
      // Calculate miles balance from user API
      const milesRes = await fetch(`/api/users/${encodeURIComponent(currentUser)}/miles`);
      const milesData = await milesRes.json();
      const points = milesData.miles_balance !== undefined ? milesData.miles_balance : count * 1000;
      
      let tier = 'Bronze';
      let progress = 0;
      let desc = '';

      if (count < 3) {
        tier = 'Bronze';
        progress = (count / 3) * 100;
        desc = `Book ${3 - count} more flight(s) for Silver tier`;
      } else if (count < 6) {
        tier = 'Silver';
        progress = ((count - 3) / 3) * 100;
        desc = `Book ${6 - count} more flight(s) for Gold tier`;
      } else if (count < 10) {
        tier = 'Gold';
        progress = ((count - 6) / 4) * 100;
        desc = `Book ${10 - count} more flight(s) for Platinum tier`;
      } else {
        tier = 'Platinum';
        progress = 100;
        desc = 'Highest loyalty tier reached!';
      }

      setLoyaltyStats({ count, points, tier, progress, desc });
      
      // Check if carbon offset is purchased on any booking
      const offsetsCount = data.filter(b => b.carbon_offset === 1).length;
      setHasGreenBadge(offsetsCount > 0);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch flights list with advanced pricing and sorting
  const fetchFlights = async () => {
    setLoadingFlights(true);
    try {
      let url = '/api/flights';
      const params = [];
      if (searchOrigin) params.push(`origin=${encodeURIComponent(searchOrigin.trim())}`);
      if (searchDestination) params.push(`destination=${encodeURIComponent(searchDestination.trim())}`);
      if (searchFlightNo) params.push(`flight_number=${encodeURIComponent(searchFlightNo.trim())}`);
      
      if (params.length > 0) {
        url += `?${params.join('&')}`;
      }

      const res = await fetch(url);
      let data = await res.json();

      // Client-side pricing filters
      data = data.filter(f => f.price <= searchPriceLimit);

      // Client-side sorting
      if (searchSort === 'price-asc') {
        data.sort((a, b) => a.price - b.price);
      } else if (searchSort === 'price-desc') {
        data.sort((a, b) => b.price - a.price);
      } else if (searchSort === 'time-asc') {
        data.sort((a, b) => a.departure_time.localeCompare(b.departure_time));
      }

      setFlights(data);
      setFlightsCountText(`${data.length} found`);
    } catch (err) {
      console.error(err);
      showToast('Error connecting to backend database.', 'error');
    } finally {
      setLoadingFlights(false);
    }
  };

  const handleResetSearch = () => {
    setSearchOrigin('');
    setSearchDestination('');
    setSearchFlightNo('');
    setSearchPriceLimit(1200);
    setSearchSort('price-asc');
    
    setTimeout(() => {
      fetchFlights();
    }, 50);
  };

  // Save Passenger Preference profile details
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/users/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: currentUser,
          email: profileEmail.trim(),
          phone: profilePhone.trim(),
          passport: profilePassport.trim(),
          nationality: profileNationality.trim(),
          default_meal: profileDefaultMeal,
          default_seat_pref: profileDefaultSeatPref
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchMilesAndProfile(currentUser);
        fetchNotifications();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Connection failed, cannot save settings.', 'error');
    }
  };

  // Fetch user reservations
  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const res = await fetch(`/api/bookings/passenger/${encodeURIComponent(currentUser)}`);
      const data = await res.json();
      setUserBookings(data);
    } catch (err) {
      console.error(err);
      showToast('Error loading reservations.', 'error');
    } finally {
      setLoadingBookings(false);
    }
  };

  // Cancel reservation
  const handleCancelBooking = async (pnr) => {
    try {
      const response = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pnr })
      });
      const data = await response.json();
      if (data.success) {
        showToast('Ticket cancelled successfully. Points adjusted.', 'success');
        fetchMilesAndProfile(currentUser);
        updateUserStats();
        fetchBookings();
        fetchNotifications();
      } else {
        showToast(data.message || 'Failed to cancel booking.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Connection error, cancellation failed.', 'error');
    }
  };

  // Booking Modal Opening (auto-fill preference preferences)
  const handleOpenBookingModal = async (flight) => {
    setSelectedFlight(flight);
    setPassengerName(currentUser);
    setCabinClass(profileDefaultSeatPref === 'First Class' ? 'First Class' : 'Economy');
    setSelectedSeat(null);
    setMealPreference(profileDefaultMeal || 'Standard');
    setBaggageAllowance('15kg Cabin');
    setLoungeAccess(false);
    setPriorityBoarding(false);
    setCheckoutPromoCode('');
    setPromoDiscountPercentage(0);
    setPromoDiscountFlat(0);
    setPromoAppliedCode('');
    setCarbonOffsetSelected(false);

    try {
      const res = await fetch(`/api/flights/${flight.flight_number}/seats`);
      const taken = await res.json();
      setOccupiedSeats(taken);
      setShowBookingModal(true);
    } catch (err) {
      console.error(err);
      showToast('Error loading seating arrangement.', 'error');
    }
  };

  const closeBookingModal = () => {
    setShowBookingModal(false);
    setSelectedFlight(null);
    setSelectedSeat(null);
  };

  const handleSelectSeat = (seatNo, seatClass) => {
    if (seatClass !== cabinClass) {
      showToast(`Please choose a seat in ${cabinClass} cabin rows.`, 'error');
      return;
    }
    setSelectedSeat(seatNo);
  };

  // Promo Code Applied
  const handleApplyPromoCode = () => {
    const code = checkoutPromoCode.trim().toUpperCase();
    if (!code) return;
    
    if (code === 'ELITE20') {
      setPromoDiscountPercentage(20);
      setPromoDiscountFlat(0);
      setPromoAppliedCode(code);
      showToast('Promo Code ELITE20 applied! 20% discount added to checkout.');
    } else if (code === 'GREEN10') {
      setPromoDiscountFlat(10);
      setPromoDiscountPercentage(0);
      setPromoAppliedCode(code);
      showToast('Promo Code GREEN10 applied! $10 flat discount added.');
    } else if (code === 'WELCOME50') {
      setPromoDiscountFlat(50);
      setPromoDiscountPercentage(0);
      setPromoAppliedCode(code);
      showToast('Promo Code WELCOME50 applied! $50 flat discount added.');
    } else {
      showToast('Invalid Coupon code.', 'error');
    }
  };

  // Complete checkout bookings
  const handleConfirmBooking = async () => {
    if (!passengerName.trim()) {
      showToast('Passenger name is required.', 'error');
      return;
    }
    if (!selectedSeat) {
      showToast('Please select a seat on the cabin grid.', 'error');
      return;
    }

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flight_number: selectedFlight.flight_number,
          passenger_name: passengerName.trim(),
          seat_number: selectedSeat,
          cabin_class: cabinClass,
          meal_preference: mealPreference,
          baggage_allowance: baggageAllowance,
          lounge_access: loungeAccess ? 1 : 0,
          priority_boarding: priorityBoarding ? 1 : 0,
          promo_code: promoAppliedCode || null,
          carbon_offset: carbonOffsetSelected ? 1 : 0
        })
      });
      
      const data = await response.json();
      if (data.success) {
        showToast(data.message || 'Ticket booked successfully! +1,000 points added!', 'success');
        setShowBookingModal(false);
        fetchMilesAndProfile(currentUser);
        updateUserStats();
        fetchNotifications();
        if (currentTab === 'flights-tab') fetchFlights();
        else if (currentTab === 'bookings-tab') fetchBookings();
      } else {
        showToast(data.message || 'Failed to book ticket.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Connection error, booking failed.', 'error');
    }
  };

  // Fare Lock Option
  const handleLockPrice = async () => {
    if (milesBalance < 150) {
      showToast('Insufficient points to lock fare. (Requires 150 points).', 'error');
      return;
    }
    try {
      const res = await fetch('/api/bookings/fare-lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flight_number: selectedFlight.flight_number,
          passenger_name: currentUser
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setShowBookingModal(false);
        fetchMilesAndProfile(currentUser);
        updateUserStats();
        fetchNotifications();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Connection error, lock failed.', 'error');
    }
  };

  // Seat Change Operations
  const handleOpenSeatChangeModal = async (booking) => {
    setSeatChangeBooking(booking);
    setChangeSelectedSeat(null);
    try {
      const res = await fetch(`/api/flights/${booking.flight_number}/seats`);
      const taken = await res.json();
      setChangeOccupiedSeats(taken);
      setShowSeatChangeModal(true);
    } catch (err) {
      console.error(err);
      showToast('Error loading seating arrangement.', 'error');
    }
  };

  const closeSeatChangeModal = () => {
    setShowSeatChangeModal(false);
    setSeatChangeBooking(null);
    setChangeSelectedSeat(null);
  };

  const handleSelectChangeSeat = (seatNo, seatClass) => {
    if (seatClass !== seatChangeBooking.cabin_class) {
      showToast(`Must select a seat corresponding to your booked cabin: ${seatChangeBooking.cabin_class}.`, 'error');
      return;
    }
    setChangeSelectedSeat(seatNo);
  };

  const handleConfirmSeatChange = async () => {
    if (!changeSelectedSeat) return;
    try {
      const response = await fetch('/api/bookings/change-seat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pnr: seatChangeBooking.pnr, new_seat_number: changeSelectedSeat })
      });
      const data = await response.json();
      if (data.success) {
        showToast(data.message, 'success');
        setShowSeatChangeModal(false);
        fetchBookings();
        fetchNotifications();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error changing seat.', 'error');
    }
  };

  // Seating Bidding Place Offers
  const handlePlaceUpgradeBid = async (e) => {
    e.preventDefault();
    if (!bidUpgradePnr) {
      showToast('Select a booking reference to bid.', 'error');
      return;
    }
    if (milesBalance < bidPointsValue) {
      showToast(`Insufficient miles. Bidding requires ${bidPointsValue} miles.`, 'error');
      return;
    }

    try {
      const res = await fetch('/api/bookings/bid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pnr: bidUpgradePnr,
          bid_amount: bidPointsValue,
          username: currentUser
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchMilesAndProfile(currentUser);
        updateUserStats();
        fetchBookings();
        fetchNotifications();
        setBidUpgradePnr('');
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Upgrade bid request failed.', 'error');
    }
  };

  // Loyalty Store Points Upgrade
  const handleLoyaltyUpgrade = async (upgradeType, pnr) => {
    if (!pnr) {
      showToast('Select a booking reference to redeem.', 'error');
      return;
    }
    try {
      const res = await fetch('/api/bookings/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pnr: pnr,
          upgrade_type: upgradeType,
          username: currentUser
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchMilesAndProfile(currentUser);
        updateUserStats();
        fetchBookings();
        fetchNotifications();
        
        // Reset selections
        if (upgradeType === 'cabin') setUpgradeCabinBookingPnr('');
        if (upgradeType === 'lounge') setUpgradeLoungeBookingPnr('');
        if (upgradeType === 'baggage') setUpgradeBaggageBookingPnr('');
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Upgrade redemption failed.', 'error');
    }
  };

  // Submit flight reviews
  const handleOpenReviewModal = (booking) => {
    setReviewBookingPnr(booking.pnr);
    setReviewRating(5);
    setReviewComment('');
    setShowReviewModal(true);
  };

  const handleConfirmReview = async () => {
    if (reviewRating < 1 || reviewRating > 5) return;
    try {
      const res = await fetch('/api/bookings/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pnr: reviewBookingPnr,
          rating: reviewRating,
          comment: reviewComment.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setShowReviewModal(false);
        fetchBookings();
        fetchNotifications();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to submit review.', 'error');
    }
  };

  // Baggage weigh tag generator
  const handleWeightScaleToggle = (booking) => {
    if (showBaggageScalePnr === booking.pnr) {
      setShowBaggageScalePnr('');
      setGeneratedTagBarcode(null);
    } else {
      setShowBaggageScalePnr(booking.pnr);
      setSuitcaseWeight(18);
      setSuitcaseWidth(45);
      setSuitcaseHeight(65);
      setGeneratedTagBarcode(null);
    }
  };

  const handleGenerateBaggageTag = (booking) => {
    const code = `${booking.pnr}-BAG-${Math.floor(Math.random()*900)+100}`;
    setGeneratedTagBarcode(code);
    showToast('Luggage weighed and Bag tag generated successfully!');
  };

  // Live flight status tracker coordinates
  const handleTrackFlight = async (e) => {
    e.preventDefault();
    if (!trackerFlightNo.trim()) return;
    
    setTrackerSearched(true);
    const selected = flights.find(f => f.flight_number.toLowerCase() === trackerFlightNo.trim().toLowerCase());
    if (selected) {
      setTrackerFlightData(selected);
    } else {
      // Create a mocked route just in case
      setTrackerFlightData({
        flight_number: trackerFlightNo.toUpperCase(),
        origin: 'New York (JFK)',
        destination: 'London (LHR)',
        status: 'On Time',
        departure_time: '2026-06-10 08:30'
      });
    }
  };

  const getFlightProgressT = (status) => {
    const s = status ? status.toLowerCase() : 'on time';
    if (s === 'on time' || s === 'delayed') return 0.0;
    if (s === 'boarding') return 0.15;
    if (s === 'departed' || s === 'mid-air') return 0.55;
    if (s === 'landed' || s === 'arrived') return 1.0;
    return 0.0; // Cancelled
  };

  // Bezier curve coordinate calculator
  const getProgressCoordinates = (t) => {
    const x0 = 50, y0 = 120;
    const x1 = 250, y1 = 20;
    const x2 = 450, y2 = 120;
    
    const x = Math.round((1-t)*(1-t)*x0 + 2*(1-t)*t*x1 + t*t*x2);
    const y = Math.round((1-t)*(1-t)*y0 + 2*(1-t)*t*y1 + t*t*y2);
    return { x, y };
  };

  // Admin Dashboard Setup
  const setupAdminTab = async () => {
    setManifestFlightNo('');
    setManifestPassengers([]);
    setStatusFlightNo('');
    setReviewsAnalyticsFlightNo('');
    setManifestReviews([]);
    
    try {
      const res = await fetch('/api/flights');
      const flightsData = await res.json();
      setAdminFlights(flightsData);
      
      const analyticsRes = await fetch('/api/admin/analytics');
      const analyticsData = await analyticsRes.json();
      
      setAdminStats({
        bookings: analyticsData.total_bookings,
        flights: analyticsData.active_routes,
        occupancy: analyticsData.average_occupancy,
        revenue: analyticsData.total_revenue
      });
      setOccupancyChartData(analyticsData.occupancy_chart || []);
      setRevenueByClass(analyticsData.revenue_by_class || []);

      // Fetch pending upgrade bids
      const bidsRes = await fetch('/api/admin/bids');
      const bidsData = await bidsRes.json();
      setAdminActiveBids(bidsData);
    } catch (err) {
      console.error('Error loading admin details:', err);
    }
  };

  const handleReviewsFlightChange = async (e) => {
    const flightNo = e.target.value;
    setReviewsAnalyticsFlightNo(flightNo);
    if (!flightNo) {
      setManifestReviews([]);
      return;
    }
    try {
      const res = await fetch(`/api/flights/${encodeURIComponent(flightNo)}/reviews`);
      const data = await res.json();
      setManifestReviews(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleProcessAdminBid = async (pnr, action) => {
    try {
      const res = await fetch('/api/admin/bids/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pnr, action })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setupAdminTab();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error processing bid.', 'error');
    }
  };

  const handleAddFlightRoute = async (e) => {
    e.preventDefault();
    if (!addFlightNo || !addOrigin || !addDest || !addTime || !addSeats || !addPrice) {
      showToast('Please fill out all required fields to launch a new route.', 'error');
      return;
    }
    try {
      const res = await fetch('/api/flights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flight_number: addFlightNo.trim(),
          origin: addOrigin.trim(),
          destination: addDest.trim(),
          departure_time: addTime.trim(),
          seats_available: parseInt(addSeats),
          price: parseInt(addPrice),
          status: addStatus
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message, 'success');
        setAddFlightNo('');
        setAddOrigin('');
        setAddDest('');
        setAddTime('');
        setAddSeats('');
        setAddPrice('');
        setAddStatus('On Time');
        setupAdminTab();
      } else {
        showToast(data.message || 'Failed to add flight route.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Connection failed. Server might be offline.', 'error');
    }
  };

  const handleManifestFlightChange = async (e) => {
    const flightNo = e.target.value;
    setManifestFlightNo(flightNo);
    if (!flightNo) {
      setManifestPassengers([]);
      return;
    }
    setLoadingManifest(true);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(flightNo)}`);
      const data = await res.json();
      setManifestPassengers(data);
    } catch (err) {
      console.error('Error fetching manifest:', err);
      showToast('Failed to load passenger manifest.', 'error');
    } finally {
      setLoadingManifest(false);
    }
  };

  const handleStatusSelectFlightChange = (e) => {
    const flightNo = e.target.value;
    setStatusFlightNo(flightNo);
    if (!flightNo) {
      setStatusValue('On Time');
      return;
    }
    const flight = adminFlights.find(f => f.flight_number === flightNo);
    if (flight) {
      setStatusValue(flight.status || 'On Time');
    }
  };

  const handleUpdateFlightStatus = async () => {
    if (!statusFlightNo) return;
    try {
      const res = await fetch('/api/flights/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flight_number: statusFlightNo,
          status: statusValue
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setupAdminTab();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update flight status.', 'error');
    }
  };

  const handleDeleteFlight = async (flightNo) => {
    if (!window.confirm(`Are you sure you want to permanently cancel and delete route ${flightNo}? All bookings for this flight will be cancelled.`)) {
      return;
    }
    try {
      const res = await fetch('/api/admin/delete-flight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flight_number: flightNo })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        setStatusFlightNo('');
        setupAdminTab();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to delete flight route.', 'error');
    }
  };

  // Pricing calculations
  const basePrice = selectedFlight?.price || 350;
  const customAddonsPrice = (loungeAccess ? 50 : 0) + (priorityBoarding ? 20 : 0);
  let totalTicketCheckout = cabinClass === 'First Class' ? Math.round(basePrice * 2.5) + customAddonsPrice : basePrice + customAddonsPrice;
  
  if (promoDiscountPercentage > 0) {
    totalTicketCheckout = Math.round(totalTicketCheckout * (1 - promoDiscountPercentage / 100));
  } else if (promoDiscountFlat > 0) {
    totalTicketCheckout = Math.max(0, totalTicketCheckout - promoDiscountFlat);
  }

  // Circle Progress stroke dash calculations
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (loyaltyStats.progress / 100) * circumference;

  // Barcode helper
  const renderCSSBarcode = () => {
    const lines = [];
    for (let i = 0; i < 30; i++) {
      const width = Math.floor(Math.random() * 3) + 1;
      const margin = Math.floor(Math.random() * 2) + 1;
      lines.push(<div key={i} className="barcode-line" style={{ width: `${width}px`, marginRight: `${margin}px`, background: 'var(--text-primary)', height: '40px' }} />);
    }
    return <div className="barcode-container" style={{ display: 'flex', alignItems: 'center', margin: '10px 0' }}>{lines}</div>;
  };

  return (
    <div id="app">
      {/* Background circles decoration */}
      <div className="bg-glow bg-glow-1"></div>
      <div className="bg-glow bg-glow-2"></div>
      <div className="bg-glow bg-glow-3"></div>

      {/* Notifications Toast */}
      <div id="toast-container" className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type} fade-in`}>
            <i className={`fa-solid ${t.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`}></i>
            <div className="toast-content">{t.message}</div>
          </div>
        ))}
      </div>

      {/* ================= AUTH VIEW ================= */}
      {!currentUser && (
        <div id="auth-container" className="auth-card glass-panel fade-in">
          <div className="auth-header">
            <div className="brand">
              <i className="fa-solid fa-plane-departure brand-icon"></i>
              <span className="brand-name">AeroSync</span>
            </div>
            <h2>{isLoginView ? 'Welcome Back' : 'Create Account'}</h2>
            <p>{isLoginView ? 'Fly higher. Travel smarter.' : 'Join AeroSync to start booking today.'}</p>
          </div>

          {isLoginView ? (
            <form onSubmit={handleLogin} className="auth-form">
              <div className="input-group">
                <label><i className="fa-solid fa-user"></i> Username</label>
                <input type="text" placeholder="Enter username" value={usernameInput} onChange={e => setUsernameInput(e.target.value)} required />
              </div>
              <div className="input-group">
                <label><i className="fa-solid fa-lock"></i> Password</label>
                <input type="password" placeholder="Enter password" value={passwordInput} onChange={e => setPasswordInput(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary btn-block">
                <span>Log In</span> <i className="fa-solid fa-right-to-bracket"></i>
              </button>
              <div className="auth-toggle">
                Don't have an account? <a onClick={() => { setIsLoginView(false); setUsernameInput(''); setPasswordInput(''); }}>Create one</a>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="auth-form">
              <div className="input-group">
                <label><i className="fa-solid fa-user"></i> Choose Username</label>
                <input type="text" placeholder="Create username" value={usernameInput} onChange={e => setUsernameInput(e.target.value)} required />
              </div>
              <div className="input-group">
                <label><i className="fa-solid fa-lock"></i> Choose Password</label>
                <input type="password" placeholder="Create password" value={passwordInput} onChange={e => setPasswordInput(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary btn-block">
                <span>Sign Up</span> <i className="fa-solid fa-user-plus"></i>
              </button>
              <div className="auth-toggle">
                Already have an account? <a onClick={() => { setIsLoginView(true); setUsernameInput(''); setPasswordInput(''); }}>Log In</a>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ================= DASHBOARD VIEW ================= */}
      {currentUser && (
        <div id="dashboard-container" className="dashboard-layout fade-in">
          {/* Sidebar */}
          <aside className="sidebar glass-panel">
            <div className="sidebar-header">
              <div className="brand" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <div className="brand-logo" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <i className="fa-solid fa-plane-departure brand-icon"></i>
                  <span className="brand-name">AeroSync</span>
                </div>
                
                {/* Notifications Bell Dropdown */}
                <div style={{ position: 'relative' }}>
                  <div className="notif-bell-wrapper" onClick={() => { setShowNotifDropdown(!showNotifDropdown); if (!showNotifDropdown) markAllNotificationsAsRead(); }}>
                    <i className="fa-solid fa-bell"></i>
                    {unreadNotifCount > 0 && <span className="notif-badge">{unreadNotifCount}</span>}
                  </div>
                  
                  {showNotifDropdown && (
                    <div className="notif-dropdown fade-in">
                      <div className="notif-dropdown-header">
                        <span>Notifications alerts</span>
                        <button className="notif-mark-read-btn" onClick={() => { markAllNotificationsAsRead(); setShowNotifDropdown(false); }}>Dismiss</button>
                      </div>
                      
                      {notifications.length === 0 ? (
                        <div className="notif-empty">No alerts received.</div>
                      ) : (
                        notifications.slice(0, 5).map(n => (
                          <div key={n.id} className={`notif-item ${!n.read ? 'unread' : ''}`}>
                            <span className="notif-item-text">{n.message}</span>
                            <span className="notif-item-time">{n.timestamp}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="user-profile">
              <div className="user-avatar-group">
                <div className="user-avatar">
                  <i className="fa-solid fa-circle-user"></i>
                </div>
                {currentUser.toLowerCase() !== 'admin' && (
                  <span className={`tier-badge ${loyaltyStats.tier.toLowerCase()}-tier`}>
                    {loyaltyStats.tier}
                  </span>
                )}
              </div>
              <div className="user-info">
                <span className="user-greeting">Welcome,</span>
                <span className="user-name" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {currentUser}
                  {hasGreenBadge && <span className="green-badge" title="Carbon Neutral offset badge"><i className="fa-solid fa-leaf"></i> Offset</span>}
                </span>
              </div>
            </div>

            {/* Loyalty Metrics Sidebar */}
            {currentUser.toLowerCase() !== 'admin' && (
              <div className="loyalty-stats-card">
                <div className="loyalty-header">
                  <span>SyncMiles Program</span>
                  <i className="fa-solid fa-medal loyalty-medal"></i>
                </div>
                <div className="loyalty-row">
                  <span className="label">Miles Balance:</span>
                  <span className="val" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{milesBalance.toLocaleString()} pts</span>
                </div>
                <div className="loyalty-row">
                  <span className="label">Booked Flights:</span>
                  <span className="val">{loyaltyStats.count}</span>
                </div>
                <div className="progress-bar-bg" style={{ height: '4px', marginTop: '8px' }}>
                  <div className="progress-bar-fill progress-green" style={{ width: `${loyaltyStats.progress}%` }}></div>
                </div>
                <span className="loyalty-desc">{loyaltyStats.desc}</span>
              </div>
            )}

            {/* Role-based tabs navigation */}
            <nav className="sidebar-menu">
              {currentUser.toLowerCase() !== 'admin' && (
                <>
                  <button className={`nav-item ${currentTab === 'flights-tab' ? 'active' : ''}`} onClick={() => setCurrentTab('flights-tab')}>
                    <i className="fa-solid fa-plane"></i>
                    <span>Search Flights</span>
                  </button>
                  <button className={`nav-item ${currentTab === 'bookings-tab' ? 'active' : ''}`} onClick={() => setCurrentTab('bookings-tab')}>
                    <i className="fa-solid fa-ticket"></i>
                    <span>My Bookings</span>
                  </button>
                  <button className={`nav-item ${currentTab === 'tracker-tab' ? 'active' : ''}`} onClick={() => setCurrentTab('tracker-tab')}>
                    <i className="fa-solid fa-map-location-dot"></i>
                    <span>Flight Status Tracker</span>
                  </button>
                  <button className={`nav-item ${currentTab === 'loyalty-tab' ? 'active' : ''}`} onClick={() => setCurrentTab('loyalty-tab')}>
                    <i className="fa-solid fa-gift"></i>
                    <span>SyncMiles Rewards</span>
                  </button>
                  <button className={`nav-item ${currentTab === 'profile-tab' ? 'active' : ''}`} onClick={() => setCurrentTab('profile-tab')}>
                    <i className="fa-solid fa-user-sliders"></i>
                    <span>My Travel Profile</span>
                  </button>
                </>
              )}
              {currentUser.toLowerCase() === 'admin' && (
                <button className={`nav-item ${currentTab === 'admin-tab' ? 'active' : ''}`} onClick={() => setCurrentTab('admin-tab')}>
                  <i className="fa-solid fa-user-gear"></i>
                  <span>Admin Console</span>
                </button>
              )}
            </nav>

            <div className="sidebar-footer">
              <button onClick={handleLogout} className="btn btn-danger btn-block">
                <i className="fa-solid fa-right-from-bracket"></i> <span>Log Out</span>
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="main-content">
            <header className="content-header">
              <div className="header-left">
                <h1>
                  {currentTab === 'flights-tab' && 'Available Flights'}
                  {currentTab === 'bookings-tab' && 'My Boarding Passes'}
                  {currentTab === 'tracker-tab' && 'Real-Time Flight Tracker'}
                  {currentTab === 'loyalty-tab' && 'SyncMiles Rewards & Upgrades'}
                  {currentTab === 'profile-tab' && 'Passenger Preference profile'}
                  {currentTab === 'admin-tab' && 'AeroSync Admin Cockpit'}
                </h1>
                <p>
                  {currentTab === 'flights-tab' && 'Search, filter, and fly across the globe.'}
                  {currentTab === 'bookings-tab' && 'Review your scheduled itineraries, seats, and extras.'}
                  {currentTab === 'tracker-tab' && 'Track live aircraft path, positions, and delayed estimations.'}
                  {currentTab === 'loyalty-tab' && 'Spend miles for cabin class upgrades, luggage limits, and lounge passes.'}
                  {currentTab === 'profile-tab' && 'Configure nationality, default dietary meals, passport, and seating.'}
                  {currentTab === 'admin-tab' && 'Schedule flight routes, monitor manifests, and review live operations.'}
                </p>
              </div>
              <div className="header-right">
                <div className="status-indicator">
                  <span className="pulse-dot"></span>
                  <span>Live Cockpit Connected</span>
                </div>
              </div>
            </header>

            {/* TAB: FLIGHTS SEARCH */}
            {currentTab === 'flights-tab' && (
              <>
                <div className="search-card glass-panel">
                  <div className="search-form-grid">
                    <div className="search-input-group">
                      <label><i className="fa-solid fa-plane-departure"></i> Origin</label>
                      <input type="text" placeholder="e.g. New York" value={searchOrigin} onChange={e => setSearchOrigin(e.target.value)} />
                    </div>
                    <div className="search-arrow">
                      <i className="fa-solid fa-right-left"></i>
                    </div>
                    <div className="search-input-group">
                      <label><i className="fa-solid fa-plane-arrival"></i> Destination</label>
                      <input type="text" placeholder="e.g. London" value={searchDestination} onChange={e => setSearchDestination(e.target.value)} />
                    </div>
                    <div className="search-input-group">
                      <label><i className="fa-solid fa-hashtag"></i> Flight No.</label>
                      <input type="text" placeholder="e.g. AS-101" value={searchFlightNo} onChange={e => setSearchFlightNo(e.target.value)} />
                    </div>
                    <div className="search-actions">
                      <button onClick={fetchFlights} className="btn btn-primary">
                        <i className="fa-solid fa-magnifying-glass"></i> Search
                      </button>
                      <button onClick={handleResetSearch} className="btn btn-secondary">
                        <i className="fa-solid fa-arrow-rotate-left"></i>
                      </button>
                    </div>
                  </div>

                  {/* Advanced Filters Matrix */}
                  <div className="search-matrix-container">
                    <div className="filter-slider-group">
                      <span>Max Price:</span>
                      <input 
                        type="range" 
                        min="100" 
                        max="1200" 
                        step="50"
                        value={searchPriceLimit} 
                        onChange={e => setSearchPriceLimit(parseInt(e.target.value))} 
                      />
                      <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>${searchPriceLimit}</span>
                    </div>

                    <div className="sort-select-group">
                      <span><i className="fa-solid fa-sort"></i> Sort By:</span>
                      <select className="sort-select" value={searchSort} onChange={e => setSearchSort(e.target.value)}>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="time-asc">Time: Chronological</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flights-section">
                  <div className="section-title">
                    <h3>Flights Matching Matrix</h3>
                    <span className="badge">{flightsCountText}</span>
                  </div>
                  {loadingFlights ? (
                    <div className="loading-state">
                      <i className="fa-solid fa-circle-notch fa-spin"></i>
                      <p>Retrieving flight schedules...</p>
                    </div>
                  ) : flights.length === 0 ? (
                    <div className="empty-state">
                      <i className="fa-solid fa-plane-slash"></i>
                      <h4>No Flights Found</h4>
                      <p>Adjust price range limits or search query cities.</p>
                    </div>
                  ) : (
                    <div className="flights-grid">
                      {flights.map(f => {
                        const fillPct = Math.min(100, Math.max(0, (f.seats_available / 150) * 100));
                        let barColor = 'progress-green';
                        let statusText = 'Seats Open';
                        if (f.seats_available <= 0) {
                          barColor = 'progress-red';
                          statusText = 'Sold Out';
                        } else if (f.seats_available < 15) {
                          barColor = 'progress-orange';
                          statusText = 'Selling Fast!';
                        }
                        
                        const statusClass = `status-${(f.status || 'On Time').toLowerCase().replace(' ', '')}`;

                        return (
                          <div key={f.flight_number} className="flight-card glass-panel fade-in">
                            <div className="flight-card-header">
                              <span className="flight-badge">{f.flight_number}</span>
                              <div style={{ display: 'flex', gap: '5px' }}>
                                {/* Mock destination weather widget */}
                                <span className="weather-tag"><i className="fa-solid fa-cloud-sun"></i> {f.destination.includes('Tokyo') ? '19°C' : f.destination.includes('London') ? '15°C' : f.destination.includes('Dubai') ? '34°C' : '22°C'}</span>
                                <span className={`status-badge ${statusClass}`}>{f.status || 'On Time'}</span>
                              </div>
                            </div>
                            
                            <div className="flight-route-display">
                              <div className="airport-info">
                                <span className="airport-city">{f.origin}</span>
                              </div>
                              <div className="route-arrow">
                                <i className="fa-solid fa-plane"></i>
                              </div>
                              <div className="airport-info" style={{ textAlign: 'right' }}>
                                <span className="airport-city">{f.destination}</span>
                              </div>
                            </div>
                            
                            <div className="flight-details-list">
                              <div className="detail-row">
                                <span className="detail-label">Departure</span>
                                <span className="detail-value">{f.departure_time}</span>
                              </div>
                              <div className="detail-row seats-status">
                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '0.8rem' }}>
                                  <span className="detail-label">{statusText}</span>
                                  <span className="detail-value">{f.seats_available} Seats Available</span>
                                </div>
                                <div className="progress-bar-bg">
                                  <div className={`progress-bar-fill ${barColor}`} style={{ width: `${f.seats_available > 0 ? fillPct : 100}%` }}></div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flight-card-footer">
                              <span className="flight-price-tag">${f.price || 350}</span>
                              <button 
                                onClick={() => handleOpenBookingModal(f)} 
                                className="btn btn-primary"
                                disabled={f.seats_available <= 0 || f.status === 'Cancelled'}
                              >
                                {f.status === 'Cancelled' ? 'Cancelled' : (f.seats_available <= 0 ? 'Sold Out' : 'Configure')}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* TAB: MY BOOKINGS */}
            {currentTab === 'bookings-tab' && (
              <div className="bookings-section">
                <div className="section-title">
                  <h3>Active Boarding Passes</h3>
                  <span className="badge">{userBookings.length} active</span>
                </div>
                {loadingBookings ? (
                  <div className="loading-state">
                    <i className="fa-solid fa-circle-notch fa-spin"></i>
                    <p>Loading your boarding passes...</p>
                  </div>
                ) : userBookings.length === 0 ? (
                  <div className="empty-state">
                    <i className="fa-solid fa-ticket-simple"></i>
                    <h4>No Active Bookings</h4>
                    <p>No tickets booked yet. Visit the search page to grab a seat!</p>
                  </div>
                ) : (
                  <div className="flights-grid">
                    {userBookings.map(b => {
                      // Apply tier VIP skin colors dynamically
                      const tierClass = `tier-skin-${loyaltyStats.tier.toLowerCase()}`;
                      
                      return (
                        <div key={b.pnr} className={`booking-card glass-panel ${tierClass} fade-in`} style={{ display: 'flex', flexDirection: 'column' }}>
                          <div className="booking-card-main" style={{ padding: '24px 24px 12px 24px', flexGrow: 1 }}>
                            <div className="flight-card-header">
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span className="flight-badge">{b.flight_number}</span>
                                {b.fare_locked === 1 && <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)' }}><i className="fa-solid fa-lock"></i> FARE LOCKED</span>}
                              </div>
                              <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>CONFIRMED</span>
                            </div>
                            
                            <div className="flight-route-display" style={{ margin: '15px 0' }}>
                              <div className="airport-info">
                                <span className="airport-city">{b.origin}</span>
                              </div>
                              <div className="route-arrow">
                                <i className="fa-solid fa-plane"></i>
                              </div>
                              <div className="airport-info" style={{ textAlign: 'right' }}>
                                <span className="airport-city">{b.destination}</span>
                              </div>
                            </div>

                            <div className="booking-ticket-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', margin: '15px 0' }}>
                              <div className="ticket-data-box">
                                <span className="ticket-data-label" style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Passenger</span>
                                <span className="ticket-data-value" style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{currentUser}</span>
                              </div>
                              <div className="ticket-data-box">
                                <span className="ticket-data-label" style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Cabin Class</span>
                                <span className="ticket-data-value" style={{ fontWeight: 'bold' }}>{b.cabin_class || 'Economy'}</span>
                              </div>
                              <div className="ticket-data-box">
                                <span className="ticket-data-label" style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Cabin Seat</span>
                                <span className="ticket-data-value" style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{b.seat_number || 'N/A'}</span>
                              </div>
                              <div className="ticket-data-box">
                                <span className="ticket-data-label" style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Gate</span>
                                <span className="ticket-data-value" style={{ fontWeight: 'bold' }}>B-12</span>
                              </div>
                            </div>

                            <div className="flight-details-list" style={{ marginTop: 0, paddingTop: '8px' }}>
                              <div className="detail-row">
                                <span className="detail-label">Departure Time</span>
                                <span className="detail-value">{b.departure_time}</span>
                              </div>
                              <div className="detail-row">
                                <span className="detail-label">PNR Code</span>
                                <span className="detail-value" style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)', fontWeight: '700' }}>{b.pnr}</span>
                              </div>
                              {b.fare_locked === 1 && (
                                <div className="detail-row" style={{ color: 'var(--danger)' }}>
                                  <span className="detail-label"><i className="fa-solid fa-hourglass-half"></i> Lock Expiry</span>
                                  <span className="detail-value" style={{ fontWeight: 'bold' }}>{b.fare_lock_expiry} (Countdown Active)</span>
                                </div>
                              )}
                            </div>

                            {/* Extra ticket add-ons indicators */}
                            <div className="boarding-pass-extras-bar">
                              {b.carbon_offset === 1 && <span className="boarding-pass-extra-tag active" style={{ color: 'var(--success)' }}><i className="fa-solid fa-leaf"></i> Carbon Offset Paid</span>}
                              <span className="boarding-pass-extra-tag"><i className="fa-solid fa-utensils"></i> Meal: {b.meal_preference}</span>
                              <span className="boarding-pass-extra-tag"><i className="fa-solid fa-briefcase"></i> Luggage: {b.baggage_allowance}</span>
                              <span className={`boarding-pass-extra-tag ${b.lounge_access ? 'active' : ''}`}>
                                <i className="fa-solid fa-mug-hot"></i> {b.lounge_access ? 'Lounge Active' : 'No Lounge'}
                              </span>
                              <span className={`boarding-pass-extra-tag ${b.priority_boarding ? 'active' : ''}`}>
                                <i className="fa-solid fa-bolt"></i> {b.priority_boarding ? 'Priority Boarding' : 'No Priority'}
                              </span>
                            </div>

                            {/* Baggage Tag weigh scale widget */}
                            {b.fare_locked !== 1 && (
                              <div className="baggage-scale-widget">
                                <div className="baggage-scale-header" onClick={() => handleWeightScaleToggle(b)} style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', color: 'var(--primary)' }}>
                                  <span><i className="fa-solid fa-scale-balanced"></i> Weigh luggage / Print Tag</span>
                                  <i className={`fa-solid ${showBaggageScalePnr === b.pnr ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
                                </div>
                                
                                {showBaggageScalePnr === b.pnr && (
                                  <div style={{ marginTop: '8px' }}>
                                    <div className="baggage-scale-inputs">
                                      <input type="number" value={suitcaseWeight} onChange={e => setSuitcaseWeight(parseFloat(e.target.value))} placeholder="Weight (kg)" />
                                      <input type="number" value={suitcaseWidth} onChange={e => setSuitcaseWidth(parseFloat(e.target.value))} placeholder="Width (cm)" />
                                      <input type="number" value={suitcaseHeight} onChange={e => setSuitcaseHeight(parseFloat(e.target.value))} placeholder="Height (cm)" />
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '5px' }}>
                                      <span>Status: <strong style={{ color: suitcaseWeight > 32 ? 'var(--danger)' : suitcaseWeight > 23 ? 'var(--warning)' : 'var(--success)' }}>
                                        {suitcaseWeight > 32 ? 'Overweight (Max 32kg)' : suitcaseWeight > 23 ? 'Overweight alert (Checked fees apply)' : 'Standard Checked bag'}
                                      </strong></span>
                                      <span>{suitcaseWeight} kg</span>
                                    </div>
                                    <div className="baggage-scale-meter-bg">
                                      <div className="baggage-scale-meter-fill" style={{
                                        width: `${Math.min(100, (suitcaseWeight / 40) * 100)}%`,
                                        backgroundColor: suitcaseWeight > 32 ? 'var(--danger)' : suitcaseWeight > 23 ? 'var(--warning)' : 'var(--success)'
                                      }}></div>
                                    </div>
                                    <button onClick={() => handleGenerateBaggageTag(b)} className="btn btn-secondary btn-block" style={{ height: '30px', fontSize: '0.75rem', marginTop: '10px' }} disabled={suitcaseWeight > 32}>
                                      Weigh & Print Label Tag
                                    </button>
                                    
                                    {generatedTagBarcode && (
                                      <div style={{ background: '#fff', color: '#000', padding: '8px', borderRadius: '4px', marginTop: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                        <div style={{ fontSize: '0.65rem', fontWeight: 'bold' }}>AEROSYNC ELITE LUGGAGE TAG</div>
                                        <div style={{ fontFamily: 'monospace', fontSize: '0.9rem', letterSpacing: '2px', fontWeight: 'bold', margin: '4px 0' }}>||||| | ||||| | |||</div>
                                        <div style={{ fontSize: '0.65rem' }}>{generatedTagBarcode} ({suitcaseWeight}kg)</div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                          </div>
                          
                          <div className="booking-divider" style={{ borderTop: '1px dashed var(--border-color)', margin: '0' }}></div>
                          
                          <div className="booking-card-action" style={{ padding: '16px 24px 24px 24px' }}>
                            {renderCSSBarcode()}
                            <div className="ticket-actions-group" style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                              {b.fare_locked !== 1 && (
                                <>
                                  <button onClick={() => handleOpenSeatChangeModal(b)} className="btn btn-secondary">
                                    <i className="fa-solid fa-chair"></i> Seat
                                  </button>
                                  <button onClick={() => handleOpenReviewModal(b)} className="btn btn-secondary" style={{ flexGrow: 1 }} disabled={b.review_rating > 0}>
                                    <i className="fa-solid fa-star"></i> {b.review_rating > 0 ? 'Reviewed' : 'Rate Flight'}
                                  </button>
                                </>
                              )}
                              {b.fare_locked === 1 && (
                                <button onClick={() => handleOpenBookingModal({ flight_number: b.flight_number, price: b.price, origin: b.origin, destination: b.destination, departure_time: b.departure_time })} className="btn btn-success" style={{ flexGrow: 2 }}>
                                  <i className="fa-solid fa-circle-check"></i> Complete booking
                                </button>
                              )}
                              <button 
                                onClick={() => { if (confirm(`Confirm cancellation for PNR ${b.pnr}?`)) handleCancelBooking(b.pnr); }} 
                                className="btn btn-danger"
                              >
                                <i className="fa-solid fa-ban"></i> Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB: FLIGHT STATUS TRACKER */}
            {currentTab === 'tracker-tab' && (
              <div className="tracker-card glass-panel fade-in">
                <div className="card-header" style={{ marginBottom: '15px' }}>
                  <h3>Live Flight Progress Status Tracker</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Enter a flight number below to trace its path on our quadratic progress grid.</p>
                </div>
                
                <form onSubmit={handleTrackFlight} className="tracker-search-bar">
                  <input type="text" placeholder="e.g. AS-101" value={trackerFlightNo} onChange={e => setTrackerFlightNo(e.target.value)} style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', outline: 'none', width: '220px' }} />
                  <button type="submit" className="btn btn-primary">Track Route</button>
                </form>

                {trackerSearched && trackerFlightData && (
                  <div className="tracker-display-panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: '500px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                      <span>{trackerFlightData.flight_number}</span>
                      <span className={`status-badge status-${trackerFlightData.status.toLowerCase().replace(' ', '')}`}>{trackerFlightData.status}</span>
                    </div>

                    <div className="tracker-canvas-container">
                      <svg className="tracker-path-svg">
                        <path d="M 50,120 Q 250,20 450,120" className="tracker-arc" />
                        {trackerFlightData.status !== 'Cancelled' && (
                          <path d="M 50,120 Q 250,20 450,120" className="tracker-arc-active" />
                        )}
                      </svg>
                      
                      {/* Calculate airplane location coordinate along quadratic arc path */}
                      {trackerFlightData.status !== 'Cancelled' && (() => {
                        const t = getFlightProgressT(trackerFlightData.status);
                        const coords = getProgressCoordinates(t);
                        
                        // Airplane rotational angle
                        let angle = 0;
                        if (t < 0.3) angle = -30;
                        else if (t < 0.7) angle = 0;
                        else angle = 30;
                        
                        return (
                          <div className="tracker-airplane-icon" style={{
                            left: `${coords.x}px`,
                            top: `${coords.y}px`,
                            transform: `translate(-50%, -50%) rotate(${angle}deg)`
                          }}>
                            <i className="fa-solid fa-plane"></i>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="tracker-legend-points">
                      <span>{trackerFlightData.origin}</span>
                      <span>{trackerFlightData.destination}</span>
                    </div>

                    <div className="tracker-status-log">
                      {trackerFlightData.status === 'Cancelled' ? (
                        <span style={{ color: 'var(--danger)' }}><i className="fa-solid fa-circle-xmark"></i> Flight AS-501 has been Cancelled. Please contact customer help desk.</span>
                      ) : trackerFlightData.status === 'Landed' ? (
                        <span style={{ color: 'var(--success)' }}><i className="fa-solid fa-circle-check"></i> Flight reached destination. Landed on schedule.</span>
                      ) : trackerFlightData.status === 'Boarding' ? (
                        <span style={{ color: 'var(--primary)' }}><i className="fa-solid fa-circle-info"></i> Aircraft at gate boarding passengers. Departure imminent.</span>
                      ) : trackerFlightData.status === 'Departed' ? (
                        <span style={{ color: 'var(--primary)' }}><i className="fa-solid fa-clock"></i> Flight mid-air en route. Estimated flight time remaining: 3h 15m.</span>
                      ) : (
                        <span><i className="fa-solid fa-clock"></i> Flight scheduled on time. Departure: {trackerFlightData.departure_time}.</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: REWARDS STORE */}
            {currentTab === 'loyalty-tab' && (
              <div className="loyalty-tab-panel tab-panel fade-in">
                <div className="loyalty-dashboard-grid">
                  
                  {/* Milestones Panel */}
                  <div className="loyalty-summary-box glass-panel">
                    <div className="loyalty-tier-badge-large bronze-tier" style={{
                      background: loyaltyStats.tier === 'Platinum' ? 'linear-gradient(135deg, #e5e4e2, #b0c4de)' :
                                  loyaltyStats.tier === 'Gold' ? 'linear-gradient(135deg, #ffd700, #daa520)' :
                                  loyaltyStats.tier === 'Silver' ? 'linear-gradient(135deg, #c0c0c0, #808080)' :
                                  'linear-gradient(135deg, #cd7f32, #a0522d)',
                      color: (loyaltyStats.tier === 'Platinum' || loyaltyStats.tier === 'Gold') ? '#000' : '#fff'
                    }}>
                      {loyaltyStats.tier} Tier
                    </div>

                    <div className="loyalty-circle-progress">
                      <svg className="progress-circle-svg">
                        <circle className="progress-circle-bg" cx="70" cy="70" r={radius}></circle>
                        <circle 
                          className="progress-circle-bar" 
                          cx="70" 
                          cy="70" 
                          r={radius}
                          style={{
                            strokeDasharray: circumference,
                            strokeDashoffset: strokeDashoffset
                          }}
                        ></circle>
                      </svg>
                      <div className="progress-circle-inner">
                        <span className="loyalty-points-big">{milesBalance.toLocaleString()}</span>
                        <span className="loyalty-points-label">Miles</span>
                      </div>
                    </div>

                    <div className="loyalty-next-milestone">
                      <i className="fa-solid fa-plane-arrival" style={{ marginRight: '6px' }}></i>
                      <span>{loyaltyStats.desc}</span>
                    </div>

                    {/* Bidding Upgrade section */}
                    <div className="bidding-status-widget" style={{ width: '100%', textAlign: 'left' }}>
                      <div className="bidding-status-widget-header">
                        <span>Seat Upgrade Bid</span>
                        <i className="fa-solid fa-gavel" style={{ color: 'var(--primary)' }}></i>
                      </div>
                      <form onSubmit={handlePlaceUpgradeBid} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <select className="redemption-booking-select" style={{ marginTop: 0 }} value={bidUpgradePnr} onChange={e => setBidUpgradePnr(e.target.value)}>
                          <option value="">-- Select active ticket --</option>
                          {userBookings.filter(b => b.cabin_class === 'Economy' && b.fare_locked !== 1).map(b => (
                            <option key={b.pnr} value={b.pnr}>PNR {b.pnr} ({b.flight_number})</option>
                          ))}
                        </select>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <input type="number" min="200" step="100" value={bidPointsValue} onChange={e => setBidPointsValue(parseInt(e.target.value))} style={{ padding: '6px 10px', width: '90px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '6px', color: '#fff', fontSize: '0.8rem', outline: 'none' }} />
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>pts bid</span>
                          <button type="submit" className="btn btn-primary" style={{ height: '30px', padding: '0 12px', fontSize: '0.75rem', marginLeft: 'auto' }} disabled={!bidUpgradePnr}>Bid</button>
                        </div>
                      </form>

                      {/* Display active bids status */}
                      {userBookings.filter(b => b.bid_amount > 0).map(b => (
                        <div key={b.pnr} style={{ marginTop: '8px', fontSize: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)', padding: '5px 8px', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                          <span>PNR {b.pnr} Upgrade Bid: {b.bid_amount} pts</span>
                          <span className={`bid-status-tag bid-status-${b.bid_status.toLowerCase()}`}>{b.bid_status}</span>
                        </div>
                      ))}
                    </div>

                  </div>

                  {/* Point Store Panel */}
                  <div className="redemption-store-card glass-panel">
                    <div className="redemption-store-title">
                      <i className="fa-solid fa-cart-shopping" style={{ color: 'var(--primary)' }}></i>
                      <h3>SyncMiles Redemption Store</h3>
                    </div>

                    <div className="redemption-items-grid">
                      {/* Cabin Upgrade */}
                      <div className="redemption-item-box">
                        <div className="redemption-item-details">
                          <h4>First Class Cabin Upgrade</h4>
                          <p>Upgrade any Economy Class ticket to First Class. Reallocates seating instantly to rows 1-2.</p>
                          <span className="redemption-item-cost">2,000 Miles</span>
                          
                          <select 
                            className="redemption-booking-select" 
                            value={upgradeCabinBookingPnr} 
                            onChange={e => setUpgradeCabinBookingPnr(e.target.value)}
                          >
                            <option value="">-- Select Active Pass --</option>
                            {userBookings.filter(b => b.cabin_class !== 'First Class' && b.fare_locked !== 1).map(b => (
                              <option key={b.pnr} value={b.pnr}>
                                PNR: {b.pnr} ({b.flight_number})
                              </option>
                            ))}
                          </select>
                        </div>
                        <button 
                          onClick={() => handleLoyaltyUpgrade('cabin', upgradeCabinBookingPnr)} 
                          className="btn btn-primary btn-block" 
                          disabled={!upgradeCabinBookingPnr || milesBalance < 2000}
                        >
                          Redeem Upgrade
                        </button>
                      </div>

                      {/* Lounge Access */}
                      <div className="redemption-item-box">
                        <div className="redemption-item-details">
                          <h4>Airport Lounge Access Pass</h4>
                          <p>Unlock airport business VIP lounges. Complimentary meals, drinks, and high-speed Wi-Fi.</p>
                          <span className="redemption-item-cost">1,200 Miles</span>
                          
                          <select 
                            className="redemption-booking-select" 
                            value={upgradeLoungeBookingPnr} 
                            onChange={e => setUpgradeLoungeBookingPnr(e.target.value)}
                          >
                            <option value="">-- Select Active Pass --</option>
                            {userBookings.filter(b => !b.lounge_access && b.fare_locked !== 1).map(b => (
                              <option key={b.pnr} value={b.pnr}>
                                PNR: {b.pnr} ({b.flight_number})
                              </option>
                            ))}
                          </select>
                        </div>
                        <button 
                          onClick={() => handleLoyaltyUpgrade('lounge', upgradeLoungeBookingPnr)} 
                          className="btn btn-primary btn-block" 
                          disabled={!upgradeLoungeBookingPnr || milesBalance < 1200}
                        >
                          Redeem Lounge Access
                        </button>
                      </div>

                      {/* Heavy baggage allowance */}
                      <div className="redemption-item-box" style={{ gridColumn: 'span 2' }}>
                        <div className="redemption-item-details">
                          <h4>Heavy Checked Luggage Allowance (40kg)</h4>
                          <p>Upgrade standard cabin limits to heavy checked bags (40kg weight capacity allowance).</p>
                          <span className="redemption-item-cost">800 Miles</span>
                          
                          <select 
                            className="redemption-booking-select" 
                            value={upgradeBaggageBookingPnr} 
                            onChange={e => setUpgradeBaggageBookingPnr(e.target.value)}
                          >
                            <option value="">-- Select Active Pass --</option>
                            {userBookings.filter(b => b.baggage_allowance !== '40kg Heavy Checked' && b.fare_locked !== 1).map(b => (
                              <option key={b.pnr} value={b.pnr}>
                                PNR: {b.pnr} ({b.flight_number} - Current limit: {b.baggage_allowance})
                              </option>
                            ))}
                          </select>
                        </div>
                        <button 
                          onClick={() => handleLoyaltyUpgrade('baggage', upgradeBaggageBookingPnr)} 
                          className="btn btn-primary btn-block" 
                          disabled={!upgradeBaggageBookingPnr || milesBalance < 800}
                        >
                          Redeem Baggage Upgrade
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PROFILE PREFERENCES */}
            {currentTab === 'profile-tab' && (
              <div className="profile-card glass-panel fade-in" style={{ padding: '24px' }}>
                <div className="card-header" style={{ marginBottom: '20px' }}>
                  <h3>My Travel Profile Preferences</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Save your nationality, passport details, emergency contacts and default preferences to auto-fill bookings checkout details.</p>
                </div>
                <form onSubmit={handleSaveProfile} className="profile-form">
                  <div className="profile-grid">
                    <div className="input-group">
                      <label>Email Address</label>
                      <input type="email" placeholder="email@example.com" value={profileEmail} onChange={e => setProfileEmail(e.target.value)} />
                    </div>
                    <div className="input-group">
                      <label>Contact Phone</label>
                      <input type="text" placeholder="+1 (555) 000-0000" value={profilePhone} onChange={e => setProfilePhone(e.target.value)} />
                    </div>
                    <div className="input-group">
                      <label>Passport Number</label>
                      <input type="text" placeholder="Passport credentials" value={profilePassport} onChange={e => setProfilePassport(e.target.value)} />
                    </div>
                    <div className="input-group">
                      <label>Nationality</label>
                      <input type="text" placeholder="e.g. American" value={profileNationality} onChange={e => setProfileNationality(e.target.value)} />
                    </div>
                    <div className="input-group">
                      <label>Default Meal Choice</label>
                      <select className="form-select" value={profileDefaultMeal} onChange={e => setProfileDefaultMeal(e.target.value)}>
                        <option value="Standard">Standard Meal</option>
                        <option value="Vegetarian">Vegetarian Plan</option>
                        <option value="Vegan">Vegan Plan</option>
                        <option value="Gluten-Free">Gluten-Free Plan</option>
                        <option value="Kosher">Kosher Plan</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Default Seating Preferred</label>
                      <select className="form-select" value={profileDefaultSeatPref} onChange={e => setProfileDefaultSeatPref(e.target.value)}>
                        <option value="Window">Window Seat</option>
                        <option value="Aisle">Aisle Seat</option>
                        <option value="First Class">First Class Row (Upgrade Choice)</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ marginTop: '15px' }}>Save Travel Preferences</button>
                </form>
              </div>
            )}

            {/* TAB: ADMIN CONSOLE */}
            {currentTab === 'admin-tab' && (
              <>
                {/* Admin Stats Top */}
                <div className="admin-stats-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                  <div className="stat-card glass-panel" style={{ padding: '20px' }}>
                    <span className="stat-label" style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Tickets Sold</span>
                    <span className="stat-value" style={{ display: 'block', fontSize: '1.8rem', fontWeight: 'bold', marginTop: '5px' }}>{adminStats.bookings}</span>
                  </div>
                  <div className="stat-card glass-panel" style={{ padding: '20px' }}>
                    <span className="stat-label" style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Active Routes</span>
                    <span className="stat-value" style={{ display: 'block', fontSize: '1.8rem', fontWeight: 'bold', marginTop: '5px' }}>{adminStats.flights}</span>
                  </div>
                  <div className="stat-card glass-panel" style={{ padding: '20px' }}>
                    <span className="stat-label" style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Average Occupancy</span>
                    <span className="stat-value" style={{ display: 'block', fontSize: '1.8rem', fontWeight: 'bold', marginTop: '5px', color: 'var(--success)' }}>{adminStats.occupancy}</span>
                  </div>
                  <div className="stat-card glass-panel" style={{ padding: '20px' }}>
                    <span className="stat-label" style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Estimated Revenue</span>
                    <span className="stat-value" style={{ display: 'block', fontSize: '1.8rem', fontWeight: 'bold', marginTop: '5px', color: 'var(--primary)' }}>{adminStats.revenue}</span>
                  </div>
                </div>

                {/* SVG Graph Layout */}
                <div className="admin-charts-grid">
                  
                  {/* Occupancy Chart */}
                  <div className="admin-chart-card glass-panel" style={{ padding: '24px' }}>
                    <div className="card-header" style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                      <i className="fa-solid fa-chart-column header-icon" style={{ fontSize: '1.5rem', color: 'var(--primary)' }}></i>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Cabin Occupancy Analytics</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Occupancy percentage comparisons by flights.</p>
                      </div>
                    </div>
                    <div className="chart-container" style={{ display: 'flex', justifyContent: 'center' }}>
                      <svg id="admin-occupancy-chart" className="analytics-chart" viewBox="0 0 600 220" style={{ width: '100%', height: '220px' }}>
                        <defs>
                          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--primary)" />
                            <stop offset="100%" stopColor="hsl(268, 90%, 45%)" stopOpacity="0.3" />
                          </linearGradient>
                        </defs>

                        {[0, 25, 50, 75, 100].map(pct => {
                          const y = 25 + 160 - (pct / 100) * 160;
                          return (
                            <g key={pct}>
                              <line x1={50} y1={y} x2={570} y2={y} style={{ stroke: 'rgba(255,255,255,0.04)', strokeWidth: '1px' }} />
                              <text x={38} y={y + 4} textAnchor="end" style={{ fill: 'var(--text-muted)', fontSize: '0.65rem' }}>{pct}%</text>
                            </g>
                          );
                        })}

                        {occupancyChartData.length === 0 ? (
                          <text x={300} y={110} textAnchor="middle" fill="var(--text-muted)">No flights available to render charts.</text>
                        ) : (
                          occupancyChartData.map((item, index) => {
                            const barSpacing = 16;
                            const width = 500;
                            const barWidth = Math.min(40, (width - (occupancyChartData.length - 1) * barSpacing) / occupancyChartData.length);
                            const x = 50 + index * (barWidth + barSpacing) + barSpacing / 2;
                            const barHeight = (item.occupancy / 100) * 160;
                            const y = 25 + 160 - barHeight;

                            return (
                              <g key={item.flight_number}>
                                <rect x={x} y={y} width={barWidth} height={Math.max(2, barHeight)} fill="url(#chartGrad)" rx={4} />
                                <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" style={{ fill: 'var(--text-primary)', fontSize: '0.7rem', fontWeight: 'bold' }}>{item.occupancy}%</text>
                                <text x={x + barWidth / 2} y={205} textAnchor="middle" style={{ fill: 'var(--text-secondary)', fontSize: '0.65rem' }}>{item.flight_number}</text>
                              </g>
                            );
                          })
                        )}
                      </svg>
                    </div>
                  </div>

                  {/* Revenue Donut Split */}
                  <div className="revenue-donut-card glass-panel">
                    <div className="card-header" style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                      <i className="fa-solid fa-chart-pie header-icon" style={{ fontSize: '1.5rem', color: 'hsl(280, 80%, 45%)' }}></i>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Revenue Class Split</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Revenue contribution by cabin grade.</p>
                      </div>
                    </div>
                    <div className="revenue-donut-display">
                      <svg width="150" height="150" viewBox="0 0 42 42" className="donut-chart">
                        <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="4.2"></circle>
                        {(() => {
                          const firstVal = revenueByClass.find(r => r.name === 'First Class')?.value || 0;
                          const ecoVal = revenueByClass.find(r => r.name === 'Economy Class')?.value || 0;
                          const total = firstVal + ecoVal;
                          
                          if (total === 0) {
                            return <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="var(--text-muted)" strokeWidth="4.2"></circle>;
                          }
                          
                          const firstPct = (firstVal / total) * 100;
                          const ecoPct = (ecoVal / total) * 100;
                          
                          return (
                            <>
                              <circle 
                                cx="21" cy="21" r="15.915" 
                                fill="transparent" 
                                stroke="var(--primary)" 
                                strokeWidth="4.2"
                                strokeDasharray={`${firstPct} ${100 - firstPct}`}
                                strokeDashoffset="25"
                              ></circle>
                              <circle 
                                cx="21" cy="21" r="15.915" 
                                fill="transparent" 
                                stroke="hsl(280, 80%, 45%)" 
                                strokeWidth="4.2"
                                strokeDasharray={`${ecoPct} ${100 - ecoPct}`}
                                strokeDashoffset={125 - firstPct}
                              ></circle>
                            </>
                          );
                        })()}
                      </svg>
                      
                      <div className="chart-center-label">
                        <span className="chart-center-val" style={{ fontSize: '1.1rem' }}>{adminStats.revenue}</span>
                        <span className="chart-center-title" style={{ fontSize: '0.55rem' }}>Revenue</span>
                      </div>
                    </div>
                    
                    <div className="revenue-donut-legend">
                      <div className="legend-dot-label">
                        <span className="legend-dot dot-first"></span>
                        <span>First Class ({(() => {
                          const firstVal = revenueByClass.find(r => r.name === 'First Class')?.value || 0;
                          const ecoVal = revenueByClass.find(r => r.name === 'Economy Class')?.value || 0;
                          const total = firstVal + ecoVal;
                          return total > 0 ? `${Math.round(firstVal/total*100)}%` : '0%';
                        })()})</span>
                      </div>
                      <div className="legend-dot-label">
                        <span className="legend-dot dot-economy"></span>
                        <span>Economy Class ({(() => {
                          const firstVal = revenueByClass.find(r => r.name === 'First Class')?.value || 0;
                          const ecoVal = revenueByClass.find(r => r.name === 'Economy Class')?.value || 0;
                          const total = firstVal + ecoVal;
                          return total > 0 ? `${Math.round(ecoVal/total*100)}%` : '0%';
                        })()})</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Admin upgrade bidding review cockpit & reviews cockpit */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  
                  {/* Bids Upgrade panel Cockpit */}
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <div className="card-header" style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                      <i className="fa-solid fa-gavel header-icon" style={{ fontSize: '1.5rem', color: 'var(--primary)' }}></i>
                      <div>
                        <h3>Seating Upgrade Bids Cockpit</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Review and process upgrade offers placed by passengers.</p>
                      </div>
                    </div>

                    <ul className="bids-list" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '250px', overflowY: 'auto' }}>
                      {adminActiveBids.length === 0 ? (
                        <li style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px', border: '1px dashed var(--border-color)', borderRadius: '8px', fontSize: '0.85rem' }}>No pending passenger upgrade bids.</li>
                      ) : (
                        adminActiveBids.map(b => (
                          <li key={b.pnr} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'capitalize' }}>{b.passenger_name} (PNR {b.pnr})</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Flight {b.flight_number} ({b.origin} ➔ {b.destination})</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 'bold', marginTop: '3px' }}>Offer Bid: {b.bid_amount} SyncMiles</div>
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button onClick={() => handleProcessAdminBid(b.pnr, 'approve')} className="btn btn-success" style={{ padding: '6px 12px', fontSize: '0.75rem', height: '30px' }}><i className="fa-solid fa-check"></i> Approve</button>
                              <button onClick={() => handleProcessAdminBid(b.pnr, 'reject')} className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '0.75rem', height: '30px' }}><i className="fa-solid fa-xmark"></i> Reject</button>
                            </div>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>

                  {/* Feedback Reviews Panel Cockpit */}
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <div className="card-header" style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                      <i className="fa-solid fa-comments header-icon" style={{ fontSize: '1.5rem', color: 'var(--warning)' }}></i>
                      <div>
                        <h3>Passenger Rating Review Feedback</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Trace traveler reviews left on routes.</p>
                      </div>
                    </div>

                    <div className="input-group">
                      <select className="form-select" value={reviewsAnalyticsFlightNo} onChange={handleReviewsFlightChange}>
                        <option value="">-- Choose Flight Route --</option>
                        {adminFlights.map(f => (
                          <option key={f.flight_number} value={f.flight_number}>{f.flight_number} ({f.origin} ➔ {f.destination})</option>
                        ))}
                      </select>
                    </div>

                    <div className="admin-reviews-list">
                      {reviewsAnalyticsFlightNo === '' ? (
                        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', padding: '15px', border: '1px dashed var(--border-color)', borderRadius: '8px' }}>Select flight to load passenger reviews.</div>
                      ) : manifestReviews.length === 0 ? (
                        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', padding: '15px', border: '1px dashed var(--border-color)', borderRadius: '8px' }}>No reviews left for flight {reviewsAnalyticsFlightNo} yet.</div>
                      ) : (
                        manifestReviews.map((r, idx) => (
                          <div key={idx} className="admin-review-item">
                            <div className="admin-review-item-header">
                              <span style={{ textTransform: 'capitalize' }}>{r.passenger_name}</span>
                              <span className="admin-review-rating-stars">
                                {Array.from({ length: 5 }).map((_, s) => (
                                  <i key={s} className={`${s < r.rating ? 'fa-solid' : 'fa-regular'} fa-star`}></i>
                                ))}
                              </span>
                            </div>
                            <p className="admin-review-comment">"{r.comment || 'No comment written.'}"</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

                <div className="admin-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
                  
                  {/* Schedule Flight */}
                  <div className="glass-panel admin-card" style={{ padding: '24px' }}>
                    <div className="card-header" style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                      <i className="fa-solid fa-circle-plus header-icon" style={{ fontSize: '1.5rem', color: 'var(--success)' }}></i>
                      <div>
                        <h3>Schedule New Flight Route</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Launch a new route and aircraft capacity configuration.</p>
                      </div>
                    </div>
                    <form onSubmit={handleAddFlightRoute} className="admin-form">
                      <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="input-group">
                          <label>Flight Number</label>
                          <input type="text" placeholder="e.g. AS-205" value={addFlightNo} onChange={e => setAddFlightNo(e.target.value)} required />
                        </div>
                        <div className="input-group">
                          <label>Aircraft Cabin Capacity</label>
                          <input type="number" min="1" placeholder="e.g. 150" value={addSeats} onChange={e => setAddSeats(e.target.value)} required />
                        </div>
                      </div>
                      <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="input-group">
                          <label>Ticket Base Price ($)</label>
                          <input type="number" min="10" placeholder="e.g. 350" value={addPrice} onChange={e => setAddPrice(e.target.value)} required />
                        </div>
                        <div className="input-group">
                          <label>Initial Status</label>
                          <select className="form-select" value={addStatus} onChange={e => setAddStatus(e.target.value)}>
                            <option value="On Time">On Time</option>
                            <option value="Delayed">Delayed</option>
                            <option value="Boarding">Boarding</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>
                      <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="input-group">
                          <label>Origin Airport</label>
                          <input type="text" placeholder="e.g. Chicago (ORD)" value={addOrigin} onChange={e => setAddOrigin(e.target.value)} required />
                        </div>
                        <div className="input-group">
                          <label>Destination Airport</label>
                          <input type="text" placeholder="e.g. Tokyo (HND)" value={addDest} onChange={e => setAddDest(e.target.value)} required />
                        </div>
                      </div>
                      <div className="input-group">
                        <label>Departure Date & Time</label>
                        <input type="text" placeholder="e.g. 2026-06-15 14:30" value={addTime} onChange={e => setAddTime(e.target.value)} required />
                      </div>
                      <button type="submit" className="btn btn-success btn-block">
                        <i className="fa-solid fa-plane-circle-check"></i> Launch Flight Route
                      </button>
                    </form>
                  </div>

                  {/* Manifest & Quick Status Manager */}
                  <div className="admin-sidebar-col" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* Manifest Card */}
                    <div className="glass-panel admin-card" style={{ padding: '24px' }}>
                      <div className="card-header" style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                        <i className="fa-solid fa-clipboard-list header-icon" style={{ fontSize: '1.5rem', color: 'var(--primary)' }}></i>
                        <div>
                          <h3>Flight Passenger Manifest</h3>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>View passenger configurations, seats, and extras.</p>
                        </div>
                      </div>
                      
                      <div className="input-group manifest-select-group">
                        <label>Select Flight Route</label>
                        <select className="form-select" value={manifestFlightNo} onChange={handleManifestFlightChange}>
                          <option value="">-- Choose a Flight Route --</option>
                          {adminFlights.map(f => (
                            <option key={f.flight_number} value={f.flight_number}>
                              {f.flight_number} ({f.origin} ➔ {f.destination})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="manifest-results" style={{ marginTop: '15px' }}>
                        <div className="manifest-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.8rem' }}>
                          <span className="manifest-title" style={{ color: 'var(--text-secondary)' }}>Booked Manifest</span>
                          <span className="badge">{manifestPassengers.length} passengers</span>
                        </div>
                        
                        <ul className="manifest-list" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                          {loadingManifest ? (
                            <li className="empty-manifest" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', padding: '15px' }}>
                              <i className="fa-solid fa-circle-notch fa-spin"></i> Retrieving manifest lists...
                            </li>
                          ) : manifestPassengers.length === 0 ? (
                            <li className="empty-manifest" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', padding: '15px', border: '1px dashed var(--border-color)', borderRadius: '8px' }}>
                              Select a scheduled flight route above.
                            </li>
                          ) : (
                            manifestPassengers.map((p, idx) => (
                              <li key={idx} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', padding: '10px 14px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                  <span style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{p.passenger_name}</span>
                                  <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{p.seat_number || 'N/A'}</span>
                                </div>
                                <div className="manifest-passenger-row-detail">
                                  <div className="manifest-extras-box">
                                    <span>{p.cabin_class}</span>
                                    <span>{p.meal_preference}</span>
                                    <span>{p.baggage_allowance}</span>
                                    {p.lounge_access === 1 && <span className="active">Lounge</span>}
                                    {p.priority_boarding === 1 && <span className="active">Priority</span>}
                                  </div>
                                  <span style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-muted)', fontSize: '0.7rem' }}>PNR: {p.pnr}</span>
                                </div>
                              </li>
                            ))
                          )}
                        </ul>
                      </div>
                    </div>

                    {/* Status & Delete Cockpit */}
                    <div className="glass-panel admin-card" style={{ padding: '24px' }}>
                      <div className="card-header" style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                        <i className="fa-solid fa-signal header-icon" style={{ fontSize: '1.5rem', color: 'var(--warning)' }}></i>
                        <div>
                          <h3>Flight Status & Deletion</h3>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Cancel routes or adjust real-time statuses.</p>
                        </div>
                      </div>
                      <div className="input-group">
                        <label>Select Flight Route</label>
                        <select className="form-select" value={statusFlightNo} onChange={handleStatusSelectFlightChange}>
                          <option value="">-- Choose a Flight Route --</option>
                          {adminFlights.map(f => (
                            <option key={f.flight_number} value={f.flight_number}>
                              {f.flight_number} ({f.origin} ➔ {f.destination})
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', width: '100%' }}>
                        <div className="input-group" style={{ flexGrow: 1, marginBottom: 0 }}>
                          <label>New Flight Status</label>
                          <select className="form-select" value={statusValue} onChange={e => setStatusValue(e.target.value)} disabled={!statusFlightNo}>
                            <option value="On Time">On Time</option>
                            <option value="Delayed">Delayed</option>
                            <option value="Boarding">Boarding</option>
                            <option value="Departed">Departed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                        <button onClick={handleUpdateFlightStatus} className="btn btn-primary" style={{ height: '42px' }} disabled={!statusFlightNo}>
                          Apply
                        </button>
                      </div>

                      {statusFlightNo && (
                        <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--danger)' }}>Dangerous Actions:</span>
                          <button onClick={() => handleDeleteFlight(statusFlightNo)} className="btn-delete-route">
                            <i className="fa-solid fa-trash-can"></i> Delete Route
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      )}

      {/* ================= BOOKING MODAL WITH TICKET CUSTOMIZATION ================= */}
      {showBookingModal && selectedFlight && (
        <div id="booking-modal" className="modal-overlay" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)',
          zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '15px'
        }}>
          <div className="modal-content glass-panel bounce-in" style={{
            maxWidth: '740px', width: '100%', background: 'var(--bg-dark)',
            border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px'
          }}>
            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Flight Cabin Seating & Ticket Customization</h3>
              <button onClick={closeBookingModal} className="modal-close" style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '1.2rem', cursor: 'pointer' }}><i className="fa-solid fa-xmark"></i></button>
            </div>
            
            <div className="modal-body-split" style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.2fr', gap: '20px' }}>
              {/* Left Details */}
              <div className="modal-section-details" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="booking-summary-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', margin: '4px 0' }}>
                    <span className="label" style={{ color: 'var(--text-secondary)' }}>Flight Reference:</span>
                    <span className="val" style={{ fontWeight: 'bold' }}>{selectedFlight.flight_number}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', margin: '4px 0' }}>
                    <span className="label" style={{ color: 'var(--text-secondary)' }}>Route:</span>
                    <span className="val" style={{ fontWeight: 'bold' }}>{selectedFlight.origin} ➔ {selectedFlight.destination}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', margin: '4px 0' }}>
                    <span className="label" style={{ color: 'var(--text-secondary)' }}>Departure:</span>
                    <span className="val" style={{ fontWeight: 'bold' }}>{selectedFlight.departure_time}</span>
                  </div>
                </div>

                <div className="input-group" style={{ marginBottom: 0 }}>
                  <label>Passenger Name</label>
                  <input type="text" placeholder="Enter full name" value={passengerName} onChange={e => setPassengerName(e.target.value)} required />
                </div>

                <div className="input-group" style={{ marginBottom: 0 }}>
                  <label>Cabin Class Option</label>
                  <select className="form-select" value={cabinClass} onChange={e => {
                    setCabinClass(e.target.value);
                    setSelectedSeat(null); // Reset seat selection on class change
                  }}>
                    <option value="Economy">Economy Cabin Class (Standard Price)</option>
                    <option value="First Class">First Cabin Class (2.5x Price Multiplier)</option>
                  </select>
                </div>

                {/* Ticket Custom Options */}
                <div className="extra-options-container">
                  <div className="extra-options-title" style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span><i className="fa-solid fa-sliders"></i> Preferences & Add-ons</span>
                    <span onClick={() => setShowAllergenPopup(!showAllergenPopup)} style={{ cursor: 'pointer', color: 'var(--primary)', fontSize: '0.75rem' }}><i className="fa-solid fa-circle-info"></i> Allergens menu</span>
                  </div>
                  
                  {showAllergenPopup && (
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      <strong>Allergen Showcase:</strong>
                      <ul style={{ paddingLeft: '15px', marginTop: '4px' }}>
                        <li>Standard: Beef steak with potatoes. (Allergens: None)</li>
                        <li>Vegetarian: Pasta Alfredo. (Allergens: Dairy, Gluten)</li>
                        <li>Vegan: Tofu rice bowl. (Allergens: Soy)</li>
                        <li>Gluten-Free: Grilled chicken breast. (Allergens: None)</li>
                        <li>Kosher: Roasted salmon. (Allergens: Fish)</li>
                      </ul>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="input-group" style={{ marginBottom: 0, gap: '4px' }}>
                      <label style={{ fontSize: '0.7rem' }}>Meal Plan</label>
                      <select className="form-select" style={{ padding: '6px 10px', fontSize: '0.8rem' }} value={mealPreference} onChange={e => setMealPreference(e.target.value)}>
                        <option value="Standard">Standard Meal</option>
                        <option value="Vegetarian">Vegetarian Plan</option>
                        <option value="Vegan">Vegan Plan</option>
                        <option value="Gluten-Free">Gluten-Free Plan</option>
                        <option value="Kosher">Kosher Plan</option>
                      </select>
                    </div>

                    <div className="input-group" style={{ marginBottom: 0, gap: '4px' }}>
                      <label style={{ fontSize: '0.7rem' }}>Baggage Allowance</label>
                      <select className="form-select" style={{ padding: '6px 10px', fontSize: '0.8rem' }} value={baggageAllowance} onChange={e => setBaggageAllowance(e.target.value)}>
                        <option value="15kg Cabin">15kg Cabin Limit</option>
                        <option value="25kg Checked">25kg Checked Allowance</option>
                        <option value="40kg Heavy Checked">40kg Heavy Checked</option>
                      </select>
                    </div>
                  </div>

                  <div className="addons-grid">
                    <label className={`addon-checkbox-label ${loungeAccess ? 'active' : ''}`}>
                      <input type="checkbox" checked={loungeAccess} onChange={e => setLoungeAccess(e.target.checked)} />
                      <span>Lounge Access (+$50)</span>
                    </label>
                    <label className={`addon-checkbox-label ${priorityBoarding ? 'active' : ''}`}>
                      <input type="checkbox" checked={priorityBoarding} onChange={e => setPriorityBoarding(e.target.checked)} />
                      <span>Priority Board (+$20)</span>
                    </label>
                  </div>

                  {/* CO2 offset offset-carbon */}
                  <label className={`addon-checkbox-label ${carbonOffsetSelected ? 'active' : ''}`} style={{ gridColumn: 'span 2' }}>
                    <input type="checkbox" checked={carbonOffsetSelected} onChange={e => setCarbonOffsetSelected(e.target.checked)} />
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><i className="fa-solid fa-leaf" style={{ color: 'var(--success)' }}></i> Offset flight carbon footprint (Offset 1.2 Tons. Costs 200 pts)</span>
                  </label>
                </div>

                {/* Promo Code Verification */}
                <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input type="text" placeholder="PROMO CODE" value={checkoutPromoCode} onChange={e => setCheckoutPromoCode(e.target.value)} style={{ padding: '6px 10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '6px', color: '#fff', fontSize: '0.75rem', outline: 'none', flexGrow: 1 }} />
                  <button type="button" onClick={handleApplyPromoCode} className="btn btn-secondary" style={{ padding: '0 12px', fontSize: '0.75rem', height: '28px' }}>Apply</button>
                  {promoAppliedCode && <span style={{ fontSize: '0.65rem', color: 'var(--success)', fontWeight: 'bold' }}><i className="fa-solid fa-circle-check"></i> Applied</span>}
                </div>

                <div className="checkout-price-card" style={{ background: 'rgba(168, 85, 247, 0.08)', border: '1px solid rgba(168, 85, 247, 0.2)', padding: '12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                  <span className="label" style={{ fontSize: '0.85rem' }}>Total Ticket Checkout Price:</span>
                  <span className="price-value" style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--primary)' }}>${totalTicketCheckout}</span>
                </div>
              </div>

              {/* Right Seat Map */}
              <div className="modal-section-seatmap" style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '20px' }}>
                <div className="seatmap-header" style={{ marginBottom: '10px' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Cabin Seating Chart</h4>
                  <div className="seat-legend" style={{ display: 'flex', gap: '8px', fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '2px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-color)' }}></span> Open</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '2px', background: 'var(--danger)' }}></span> Booked</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '2px', background: 'var(--primary)' }}></span> Selected</div>
                  </div>
                </div>

                <div className="cabin-indicator" style={{ textAlign: 'center', fontSize: '0.65rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', padding: '2px', borderRadius: '4px', marginBottom: '8px' }}>First Cabin Rows (First Class rows 1-2)</div>
                
                <div className="seat-map-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', justifyItems: 'center' }}>
                  {Array.from({ length: 8 }).map((_, rIdx) => {
                    const row = rIdx + 1;
                    const isFirstClassRow = row <= 2;
                    
                    return ['A', 'B', 'C', 'aisle', 'D', 'E', 'F'].map((colKey, cIdx) => {
                      if (colKey === 'aisle') {
                        return <div key={`aisle-${row}`} className="seat-aisle-space" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: 'var(--text-muted)' }}>{row}</div>;
                      }

                      const seatNo = `${row}${colKey}`;
                      const isOccupied = occupiedSeats.includes(seatNo);
                      const isSelected = selectedSeat === seatNo;
                      
                      let seatBg = 'rgba(255,255,255,0.06)';
                      let seatColor = 'var(--text-primary)';
                      let border = '1px solid var(--border-color)';
                      let cursor = 'pointer';

                      if (isFirstClassRow) {
                        border = '1px solid rgba(245, 158, 11, 0.2)';
                      }

                      if (isOccupied) {
                        seatBg = 'var(--danger)';
                        seatColor = '#fff';
                        border = 'none';
                        cursor = 'not-allowed';
                      } else if (isSelected) {
                        seatBg = 'var(--primary)';
                        seatColor = '#fff';
                        border = 'none';
                      }

                      return (
                        <div 
                          key={seatNo} 
                          style={{
                            width: '28px', height: '28px', borderRadius: '6px',
                            background: seatBg, color: seatColor, border: border, cursor: cursor,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.75rem', fontWeight: 'bold'
                          }}
                          onClick={() => !isOccupied && handleSelectSeat(seatNo, isFirstClassRow ? 'First Class' : 'Economy')}
                        >
                          {colKey}
                        </div>
                      );
                    });
                  })}
                </div>
                
                <div className="cabin-indicator" style={{ textAlign: 'center', fontSize: '0.65rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', padding: '2px', borderRadius: '4px', marginTop: '8px' }}>Economy Cabin Rows (Economy Class rows 3-8)</div>

                <div className="selected-seat-desc" style={{ marginTop: '10px', fontSize: '0.8rem', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '5px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Selected Cabin Seat:</span>
                  <span className="val" style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{selectedSeat || 'None'}</span>
                </div>
              </div>
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
              <button onClick={handleLockPrice} className="btn btn-secondary" style={{ marginRight: 'auto' }}><i className="fa-solid fa-lock"></i> Lock Price (150 pts)</button>
              <button onClick={closeBookingModal} className="btn btn-secondary">Close</button>
              <button onClick={handleConfirmBooking} className="btn btn-primary" disabled={!selectedSeat}>
                <i className="fa-solid fa-circle-check"></i> Complete Checkout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SEAT CHANGE REALLOCATION MODAL ================= */}
      {showSeatChangeModal && seatChangeBooking && (
        <div id="seat-change-modal" className="modal-overlay" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)',
          zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '15px'
        }}>
          <div className="modal-content glass-panel bounce-in" style={{
            maxWidth: '500px', width: '100%', background: 'var(--bg-dark)',
            border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px'
          }}>
            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Reallocate Cabin Seating</h3>
                <p className="seatmap-change-title">Change seat for booking PNR: {seatChangeBooking.pnr} ({seatChangeBooking.cabin_class})</p>
              </div>
              <button onClick={closeSeatChangeModal} className="modal-close" style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '1.2rem', cursor: 'pointer' }}><i className="fa-solid fa-xmark"></i></button>
            </div>
            
            <div className="modal-body-split">
              <div className="modal-section-seatmap" style={{ paddingLeft: 0 }}>
                <div className="seat-map-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', justifyItems: 'center' }}>
                  {Array.from({ length: 8 }).map((_, rIdx) => {
                    const row = rIdx + 1;
                    const isFirstClassRow = row <= 2;
                    
                    return ['A', 'B', 'C', 'aisle', 'D', 'E', 'F'].map((colKey, cIdx) => {
                      if (colKey === 'aisle') {
                        return <div key={`aisle-${row}`} className="seat-aisle-space" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row}</div>;
                      }

                      const seatNo = `${row}${colKey}`;
                      const isOccupied = changeOccupiedSeats.includes(seatNo);
                      const isSelected = changeSelectedSeat === seatNo;
                      const isCurrentSeat = seatChangeBooking.seat_number === seatNo;
                      
                      let seatBg = 'rgba(255,255,255,0.06)';
                      let seatColor = 'var(--text-primary)';
                      let border = isFirstClassRow ? '1px solid rgba(245, 158, 11, 0.2)' : '1px solid var(--border-color)';
                      let cursor = 'pointer';

                      if (isCurrentSeat) {
                        seatBg = 'rgba(16, 185, 129, 0.12)';
                        border = '1px solid var(--success)';
                        cursor = 'not-allowed';
                      } else if (isOccupied) {
                        seatBg = 'var(--danger)';
                        seatColor = '#fff';
                        border = 'none';
                        cursor = 'not-allowed';
                      } else if (isSelected) {
                        seatBg = 'var(--primary)';
                        seatColor = '#fff';
                        border = 'none';
                      }

                      return (
                        <div 
                          key={seatNo} 
                          style={{
                            width: '32px', height: '32px', borderRadius: '6px',
                            background: seatBg, color: seatColor, border: border, cursor: cursor,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.8rem', fontWeight: 'bold'
                          }}
                          onClick={() => !isOccupied && !isCurrentSeat && handleSelectChangeSeat(seatNo, isFirstClassRow ? 'First Class' : 'Economy')}
                        >
                          {colKey}
                        </div>
                      );
                    });
                  })}
                </div>

                <div className="selected-seat-desc" style={{ marginTop: '16px', fontSize: '0.85rem', textAlign: 'center' }}>
                  <div style={{ color: 'var(--text-secondary)' }}>Current Seat: <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>{seatChangeBooking.seat_number}</span></div>
                  <div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Reallocated Seat: <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{changeSelectedSeat || 'None selected'}</span></div>
                </div>
              </div>
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
              <button onClick={closeSeatChangeModal} className="btn btn-secondary">Close</button>
              <button onClick={handleConfirmSeatChange} className="btn btn-primary" disabled={!changeSelectedSeat}>
                <i className="fa-solid fa-circle-check"></i> Save Allocation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= LEAVE FLIGHT REVIEW MODAL ================= */}
      {showReviewModal && (
        <div id="review-modal" className="modal-overlay" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)',
          zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '15px'
        }}>
          <div className="modal-content glass-panel bounce-in" style={{
            maxWidth: '440px', width: '100%', background: 'var(--bg-dark)',
            border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px'
          }}>
            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3>Submit Flight Review Feedback</h3>
              <button onClick={() => setShowReviewModal(false)} className="modal-close" style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '1.2rem', cursor: 'pointer' }}><i className="fa-solid fa-xmark"></i></button>
            </div>
            
            <div className="modal-body">
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Rate your flight experience:</label>
              
              {/* Stars selector input row */}
              <div className="rating-stars-input-row">
                {[1, 2, 3, 4, 5].map(val => (
                  <i 
                    key={val} 
                    className={`rating-star-btn fa-star ${val <= reviewRating ? 'fa-solid active' : 'fa-regular'}`}
                    onClick={() => setReviewRating(val)}
                  ></i>
                ))}
              </div>

              <div className="input-group" style={{ marginTop: '15px' }}>
                <label>Add feedback comments (optional):</label>
                <textarea 
                  className="review-textarea" 
                  rows="3" 
                  placeholder="Share details about crew service, seating comfort, food quality..." 
                  value={reviewComment} 
                  onChange={e => setReviewComment(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
              <button onClick={() => setShowReviewModal(false)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleConfirmReview} className="btn btn-primary">
                <i className="fa-solid fa-paper-plane"></i> Submit Feedback
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
