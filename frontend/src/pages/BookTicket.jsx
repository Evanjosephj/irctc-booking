import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createBooking } from '../services/api';

const BookTicket = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { train, travelDate } = location.state || {};

  const [passengers, setPassengers] = useState([
    { name: '', age: '', gender: 'male', berthPreference: 'lower' }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!train) {
    return (
      <div className="container" style={{ paddingTop: '40px' }}>
        <div className="alert alert-error">
          No train selected. Please search and select a train first.
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Go to Search
        </button>
      </div>
    );
  }

  const addPassenger = () => {
    if (passengers.length >= train.availableSeats) {
      alert(`Only ${train.availableSeats} seats available!`);
      return;
    }
    setPassengers([...passengers, { name: '', age: '', gender: 'male', berthPreference: 'lower' }]);
  };

  const removePassenger = (index) => {
    if (passengers.length === 1) {
      alert('At least one passenger is required');
      return;
    }
    const newPassengers = passengers.filter((_, i) => i !== index);
    setPassengers(newPassengers);
  };

  const handlePassengerChange = (index, field, value) => {
    const newPassengers = [...passengers];
    newPassengers[index][field] = value;
    setPassengers(newPassengers);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate passengers
    for (let i = 0; i < passengers.length; i++) {
      if (!passengers[i].name || !passengers[i].age) {
        setError(`Please fill all details for Passenger ${i + 1}`);
        setLoading(false);
        return;
      }
      if (passengers[i].age < 1 || passengers[i].age > 120) {
        setError(`Invalid age for Passenger ${i + 1}`);
        setLoading(false);
        return;
      }
    }

    try {
      const bookingData = {
        trainId: train.id,
        passengers,
        travelDate
      };

      await createBooking(bookingData);
      alert('🎉 Booking Confirmed Successfully!');
      navigate('/bookings');
    } catch (error) {
      console.error('Booking error:', error);
      setError(error.response?.data?.message || 'Failed to create booking');
    }
    setLoading(false);
  };

  const totalPrice = train.price * passengers.length;

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
      <h1 style={{ textAlign: 'center', color: '#1a56db', marginBottom: '30px' }}>
        Book Your Ticket
      </h1>

      {/* Train Details */}
      <div className="card" style={{ marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '15px', color: '#1a56db' }}>
          {train.trainNumber} - {train.trainName}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          <div>
            <strong>From:</strong> {train.source}
          </div>
          <div>
            <strong>To:</strong> {train.destination}
          </div>
          <div>
            <strong>Date:</strong> {new Date(travelDate).toLocaleDateString()}
          </div>
          <div>
            <strong>Departure:</strong> {train.departureTime}
          </div>
          <div>
            <strong>Arrival:</strong> {train.arrivalTime}
          </div>
          <div>
            <strong>Price per seat:</strong> ₹{train.price}
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* Passenger Form */}
      <form onSubmit={handleSubmit}>
        <h3 style={{ marginBottom: '20px', color: '#374151' }}>Passenger Details</h3>

        {passengers.map((passenger, index) => (
          <div key={index} className="card" style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h4 style={{ color: '#1a56db' }}>Passenger {index + 1}</h4>
              {passengers.length > 1 && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => removePassenger(index)}
                  style={{ padding: '0.4rem 1rem' }}
                >
                  Remove
                </button>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={passenger.name}
                  onChange={(e) => handlePassengerChange(index, 'name', e.target.value)}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Age *</label>
                <input
                  type="number"
                  value={passenger.age}
                  onChange={(e) => handlePassengerChange(index, 'age', e.target.value)}
                  placeholder="Enter age"
                  min="1"
                  max="120"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Gender *</label>
                <select
                  value={passenger.gender}
                  onChange={(e) => handlePassengerChange(index, 'gender', e.target.value)}
                  required
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Berth Preference</label>
                <select
                  value={passenger.berthPreference}
                  onChange={(e) => handlePassengerChange(index, 'berthPreference', e.target.value)}
                >
                  <option value="lower">Lower</option>
                  <option value="middle">Middle</option>
                  <option value="upper">Upper</option>
                  <option value="side-lower">Side Lower</option>
                  <option value="side-upper">Side Upper</option>
                </select>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          className="btn btn-outline"
          onClick={addPassenger}
          style={{ marginBottom: '20px' }}
          disabled={passengers.length >= train.availableSeats}
        >
          + Add Another Passenger
        </button>

        {/* Price Summary */}
        <div className="card" style={{ background: '#f9fafb' }}>
          <h3 style={{ marginBottom: '15px', color: '#374151' }}>Payment Summary</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>Price per ticket:</span>
            <span>₹{train.price}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>Number of passengers:</span>
            <span>{passengers.length}</span>
          </div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            paddingTop: '10px', 
            borderTop: '2px solid #d1d5db',
            fontSize: '1.3rem',
            fontWeight: 'bold',
            color: '#059669'
          }}>
            <span>Total Amount:</span>
            <span>₹{totalPrice}</span>
          </div>
        </div>

        <button 
          type="submit" 
          className="btn btn-success"
          disabled={loading}
          style={{ width: '100%', marginTop: '20px', padding: '14px', fontSize: '1.1rem' }}
        >
          {loading ? 'Processing...' : `💳 Confirm Booking & Pay ₹${totalPrice}`}
        </button>
      </form>
    </div>
  );
};

export default BookTicket;