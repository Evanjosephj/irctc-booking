const express = require('express');
const fs = require('fs');
const path = require('path');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();
const trainsFile = path.join(__dirname, '../data/trains.json');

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

// GET /api/trains - Get all trains (public)
router.get('/', (req, res) => {
  try {
    const trains = getTrains();
    res.json(trains);
  } catch (error) {
    console.error('Get trains error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/trains/search - Search trains
router.post('/search', (req, res) => {
  try {
    const { source, destination, date } = req.body;

    if (!source || !destination || !date) {
      return res.status(400).json({ message: 'Source, destination, and date are required' });
    }

    const trains = getTrains();

    // Filter trains by source and destination (case-insensitive)
    const filteredTrains = trains.filter(train => 
      train.source.toLowerCase() === source.toLowerCase() &&
      train.destination.toLowerCase() === destination.toLowerCase() &&
      train.availableSeats > 0
    );

    res.json(filteredTrains);
  } catch (error) {
    console.error('Search trains error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/trains - Add new train (Admin only)
router.post('/', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const { trainNumber, trainName, source, destination, departureTime, arrivalTime, availableSeats, price } = req.body;

    // Validate input
    if (!trainNumber || !trainName || !source || !destination || !departureTime || !arrivalTime || !availableSeats || !price) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const trains = getTrains();

    // Check if train number already exists
    const existingTrain = trains.find(t => t.trainNumber === trainNumber);
    if (existingTrain) {
      return res.status(400).json({ message: 'Train with this number already exists' });
    }

    // Create new train
    const newTrain = {
      id: Date.now().toString(),
      trainNumber,
      trainName,
      source,
      destination,
      departureTime,
      arrivalTime,
      availableSeats: parseInt(availableSeats),
      totalSeats: parseInt(availableSeats),
      price: parseFloat(price),
      createdAt: new Date().toISOString()
    };

    trains.push(newTrain);
    saveTrains(trains);

    res.status(201).json({
      message: 'Train added successfully',
      train: newTrain
    });
  } catch (error) {
    console.error('Add train error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/trains/:id - Delete train (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const trains = getTrains();

    const filteredTrains = trains.filter(t => t.id !== id);

    if (trains.length === filteredTrains.length) {
      return res.status(404).json({ message: 'Train not found' });
    }

    saveTrains(filteredTrains);
    res.json({ message: 'Train deleted successfully' });
  } catch (error) {
    console.error('Delete train error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;