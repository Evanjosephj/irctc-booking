const express = require('express');
const fs = require('fs');
const path = require('path');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
const bookingsFile = path.join(__dirname, '../data/bookings.json');
const trainsFile = path.join(__dirname, '../data/trains.json');

// Helper: Read bookings
const getBookings = () => {
  try {
    const data = fs.readFileSync(bookingsFile, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Helper: Save bookings
const saveBookings = (bookings) => {
  fs.writeFileSync(bookingsFile, JSON.stringify(bookings, null, 2));
};

// Helper: Read trains
const getTrains = () => {
  try {
    const data = fs.readFileSync(trainsFile, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Helper: Save trains
const saveTrains = (trains) => {
  fs.writeFileSync(trainsFile, JSON.stringify(trains, null, 2));
};

// GET /api/bookings - Get user's bookings
router.get('/', authMiddleware, (req, res) => {
  try {
    const bookings = getBookings();
    
    // Filter bookings for current user
    const userBookings = bookings.filter(b => b.userId === req.user.id);
    
    res.json(userBookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/bookings - Create new booking
router.post('/', authMiddleware, (req, res) => {
  try {
    const { trainId, passengers, travelDate } = req.body;

    // Validate input
    if (!trainId || !passengers || !Array.isArray(passengers) || passengers.length === 0 || !travelDate) {
      return res.status(400).json({ message: 'Train, passengers, and travel date are required' });
    }

    const trains = getTrains();
    const bookings = getBookings();

    // Find train
    const train = trains.find(t => t.id === trainId);
    if (!train) {
      return res.status(404).json({ message: 'Train not found' });
    }

    // Check if enough seats available
    if (train.availableSeats < passengers.length) {
      return res.status(400).json({ message: 'Not enough seats available' });
    }

    // Calculate total price
    const totalPrice = train.price * passengers.length;

    // Create booking
    const newBooking = {
      id: Date.now().toString(),
      userId: req.user.id,
      trainId: train.id,
      trainNumber: train.trainNumber,
      trainName: train.trainName,
      source: train.source,
      destination: train.destination,
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
      travelDate,
      passengers,
      totalPrice,
      status: 'confirmed',
      bookingDate: new Date().toISOString()
    };

    bookings.push(newBooking);
    saveBookings(bookings);

    // Update train seats
    train.availableSeats -= passengers.length;
    saveTrains(trains);

    res.status(201).json({
      message: 'Booking confirmed successfully',
      booking: newBooking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/bookings/:id - Cancel booking
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const bookings = getBookings();
    const trains = getTrains();

    // Find booking
    const booking = bookings.find(b => b.id === id && b.userId === req.user.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if already cancelled
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    // Update booking status
    booking.status = 'cancelled';
    booking.cancelledAt = new Date().toISOString();
    saveBookings(bookings);

    // Restore train seats
    const train = trains.find(t => t.id === booking.trainId);
    if (train) {
      train.availableSeats += booking.passengers.length;
      saveTrains(trains);
    }

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;