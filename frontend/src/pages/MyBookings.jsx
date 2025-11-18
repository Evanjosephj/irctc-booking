import { useState, useEffect } from 'react';
import { getMyBookings, cancelBooking } from '../services/api';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await getMyBookings();
      setBookings(response.data);
    } catch (error) {
      console.error('Fetch bookings error:', error);
      setError('Failed to load bookings');
    }
    setLoading(false);
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await cancelBooking(bookingId);
      alert('Booking cancelled successfully!');
      fetchBookings(); // Refresh the list
    } catch (error) {
      console.error('Cancel booking error:', error);
      alert(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '40px' }}>
        <div className="loading">
          <h2>Loading your bookings...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px' }}>
      <h1 style={{ textAlign: 'center', color: '#1a56db', marginBottom: '30px' }}>
        My Bookings
      </h1>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="empty-state">
          <h3>No bookings yet</h3>
          <p>You haven't made any train bookings yet.</p>
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.href = '/'}
            style={{ marginTop: '20px' }}
          >
            Search Trains
          </button>
        </div>
      ) : (
        <div>
          {bookings.map((booking) => (
            <div key={booking.id} className="card" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                <div>
                  <h3 style={{ color: '#1a56db', marginBottom: '5px' }}>
                    {booking.trainNumber} - {booking.trainName}
                  </h3>
                  <span className={`badge ${booking.status === 'confirmed' ? 'badge-success' : 'badge-danger'}`}>
                    {booking.status.toUpperCase()}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>
                    ₹{booking.totalPrice}
                  </div>
                  <small style={{ color: '#6b7280' }}>
                    Booking ID: {booking.id}
                  </small>
                </div>
              </div>

              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '15px',
                marginBottom: '15px',
                paddingBottom: '15px',
                borderBottom: '1px solid #e5e7eb'
              }}>
                <div>
                  <strong>From:</strong> {booking.source}
                </div>
                <div>
                  <strong>To:</strong> {booking.destination}
                </div>
                <div>
                  <strong>Travel Date:</strong> {new Date(booking.travelDate).toLocaleDateString()}
                </div>
                <div>
                  <strong>Departure:</strong> {booking.departureTime}
                </div>
                <div>
                  <strong>Arrival:</strong> {booking.arrivalTime}
                </div>
                <div>
                  <strong>Booked On:</strong> {new Date(booking.bookingDate).toLocaleDateString()}
                </div>
              </div>

              <div>
                <h4 style={{ marginBottom: '10px', color: '#374151' }}>
                  Passengers ({booking.passengers.length})
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '10px' }}>
                  {booking.passengers.map((passenger, index) => (
                    <div 
                      key={index}
                      style={{ 
                        background: '#f9fafb', 
                        padding: '10px', 
                        borderRadius: '4px',
                        border: '1px solid #e5e7eb'
                      }}
                    >
                      <div><strong>{passenger.name}</strong></div>
                      <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                        Age: {passenger.age} | {passenger.gender} | {passenger.berthPreference}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {booking.status === 'confirmed' && (
                <button 
                  className="btn btn-danger"
                  onClick={() => handleCancel(booking.id)}
                  style={{ marginTop: '15px' }}
                >
                  Cancel Booking
                </button>
              )}

              {booking.status === 'cancelled' && booking.cancelledAt && (
                <div className="alert alert-error" style={{ marginTop: '15px' }}>
                  Cancelled on: {new Date(booking.cancelledAt).toLocaleString()}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;